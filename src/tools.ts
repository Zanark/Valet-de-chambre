import { describeOutfit, getGarment, historicalGarments, outfitLabel, outfitUsesReference, shortSleeveColors, shortSleeveReference, validOutfit, wardrobe, type Mood, type Outfit } from './wardrobe';
import { scoreBadge } from './fashion-score';
import { personalRatingBadge } from './personal-ratings';
import { addWear, assessPurchase, buildCapsule, dailyLooks, initialLife, matchInspiration, outfitKey, pickForToday, rateOutfit, recordTodayPick, today, todayPickCandidates, validDate, validateLife, type LifeState, type WearEntry } from './life';
import { downloadJson, preparePhoto, readLife, verifyBackupPhotos, writeLife } from './private-store';
import './tools.css';
import { captureFormDrafts } from './preferences-export';
import { editorialAsset } from './editorial-assets';
import { garmentImageName } from './garment-art';
import { colourContexts, colourGuideView, type ColourContext } from './colour-guide';

const escape = (v: string): string => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const tabs = { board: 'Outfit board', diary: 'Wear diary', daily: 'Daily assistant', inspiration: 'Recreate a look', capsule: 'Travel capsule', purchase: 'Buy or skip?', colour: 'Colour guide' };
type Tab = keyof typeof tabs;
type CapsuleResult = ReturnType<typeof buildCapsule>;
const field = (data: FormData, name: string): string => String(data.get(name) ?? '').trim();
const file = (data: FormData, name: string): File | undefined => {
  const value = data.get(name);
  return value instanceof File && value.size > 0 ? value : undefined;
};
const checked = (data: FormData, name: string): boolean => data.get(name) === 'on';
const action = (name: string, label: string, id = ''): string => `<button class="secondary-button" type="button" data-action="${name}" data-id="${escape(id)}">${label}</button>`;

export class WardrobeTools {
  private state = initialLife();
  private tab: Tab = 'board';
  private colourContext: ColourContext = 'casual';
  private ready = false;
  private ratingsReadable = false;
  private canSave = false;
  private busy = false;
  private notice = '';
  private error = '';
  private message = '';
  private positions = [50, 25, 50, 75];
  private compare: Outfit = { topId: 'white-tee', bottomId: 'blue-jeans' };
  private editId = '';
  private favorites = false;
  private compareEntries = ['', ''];
  private daily = { date: today(), mood: 'all' as Mood, weather: 'mild', avoid: true };
  private inspiration = { top: '#d3bfdd', bottom: '#292b2c', shape: 'relaxed', brief: '' };
  private inspirationResult?: ReturnType<typeof matchInspiration>;
  private capsule?: CapsuleResult;
  private capsuleName = 'A small escape';
  private purchase?: ReturnType<typeof assessPurchase>;
  private candidate = { category: 'top' as 'top' | 'bottom', color: '#eeeef0', model: 'long-sleeve' };
  private pointer?: { id: number; piece: number };
  private resetForms = new Set<string>();
  private exportDrafts: ReturnType<typeof captureFormDrafts> = {};

  constructor(private root: HTMLElement, private current: () => Outfit,
    private choose: (look: Outfit) => void, private changed: () => void) {
    root.addEventListener('click', event => {
      const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!target || this.busy) return;
      if (target.hasAttribute('data-open-backup')) {
        const heading = this.root.querySelector<HTMLElement>('#backup-heading');
        const details = heading?.closest('details');
        if (heading && details) {
          details.open = true;
          heading.scrollIntoView({ block: 'start' });
          heading.focus({ preventScroll: true });
        }
        return;
      }
      if (target.dataset.tool && target.dataset.tool in tabs) { this.tab = target.dataset.tool as Tab; this.render(); }
      if (target.dataset.action) void this.run(() => this.act(target.dataset.action!, target.dataset.id ?? ''));
    });
    root.addEventListener('submit', event => {
      const form = event.target as HTMLFormElement;
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      const invalid = [...form.elements].find((element): element is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
        (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement)
        && element.willValidate && !element.validity.valid);
      if (invalid) {
        invalid.scrollIntoView({ block: 'center' }); invalid.focus({ preventScroll: true }); invalid.reportValidity(); return;
      }
      const data = new FormData(form);
      void this.run(() => this.submit(form.id, data));
    });
    root.addEventListener('change', event => {
      const input = event.target as HTMLInputElement;
      if (input.id === 'tool-picker' && input.value in tabs) {
        this.tab = input.value as Tab; this.render(); return;
      }
      if (input.id === 'colour-context' && input.value in colourContexts) {
        this.colourContext = input.value as ColourContext; this.render(); return;
      }
      if (input.dataset.laundry) void this.run(async () => {
        const next = structuredClone(this.state), id = input.dataset.laundry!;
        next.laundry = input.checked ? [...new Set([...next.laundry, id])] : next.laundry.filter(g => g !== id);
        await this.commit(next, 'Availability updated');
      });
      if (input.id === 'diary-favorites') { this.favorites = input.checked; this.render(); }
      if (['topId', 'bottomId'].includes(input.name) && input.closest('#diary-form, #plan-form')) {
        const form = input.closest('form')!;
        const top = form.querySelector<HTMLSelectElement>('select[name="topId"]')!.value;
        const bottom = form.querySelector<HTMLSelectElement>('select[name="bottomId"]')!.value;
        const outer = form.querySelector<HTMLInputElement>('input[name="shortSleeveColor"]')?.value;
        const fields = getGarment(top).model === 'short-sleeve'
          || (outer === 'light-olive' && top !== 'white-tee')
          || (outer === 'cloud-white' && (top !== 'lilac-tee' || getGarment(bottom).model !== 'jeans'))
          ? ['layered', 'shortSleeveColor', 'tuck']
          : input.name === 'topId' && form.querySelector<HTMLInputElement>('input[name="tuck"]')?.value === 'tucked' ? ['tuck'] : [];
        for (const name of fields) {
          const hidden = form.querySelector<HTMLInputElement>(`input[name="${name}"]`);
          if (hidden) hidden.value = '';
        }
        if (fields.length) input.closest('label')?.querySelector('.small-muted')?.remove();
      }
      if (input.id === 'board-top' || input.id === 'board-bottom') {
        this.choose(input.id === 'board-top' ? { topId: input.value, bottomId: this.current().bottomId }
          : { ...this.current(), bottomId: input.value });
        this.render();
      }
      if (input.id === 'compare-top' || input.id === 'compare-bottom') {
        this.compare = input.id === 'compare-top' ? { topId: input.value, bottomId: this.compare.bottomId }
          : { ...this.compare, bottomId: input.value }; this.render();
      }
      if (input.id.startsWith('compare-entry-')) {
        this.compareEntries[Number(input.id.slice(-1))] = input.value; this.render();
      }
    });
    root.addEventListener('keydown', event => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-piece]');
      if (!target || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const piece = Number(target.dataset.piece), axis = event.key === 'ArrowLeft' || event.key === 'ArrowRight' ? 0 : 1;
      this.positions[piece * 2 + axis] += (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) * (event.shiftKey ? 10 : 3);
      this.movePiece(piece);
    });
    root.addEventListener('dragstart', event => {
      const piece = (event.target as HTMLElement).closest<HTMLElement>('[data-piece]')?.dataset.piece;
      if (piece !== undefined) event.dataTransfer?.setData('text/plain', piece);
    });
    root.addEventListener('dragover', event => { if ((event.target as HTMLElement).closest('.board-stage')) event.preventDefault(); });
    root.addEventListener('drop', event => {
      if (!(event.target as HTMLElement).closest('.board-stage')) return;
      const value = event.dataTransfer?.getData('text/plain');
      if (value !== '0' && value !== '1') return;
      event.preventDefault(); this.place(Number(value), event.clientX, event.clientY);
    });
    root.addEventListener('pointerdown', event => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-piece]');
      if (!target || event.pointerType !== 'touch') return;
      this.pointer = { id: event.pointerId, piece: Number(target.dataset.piece) };
      target.setPointerCapture(event.pointerId);
    });
    root.addEventListener('pointermove', event => {
      if (this.pointer?.id === event.pointerId) this.place(this.pointer.piece, event.clientX, event.clientY);
    });
    for (const name of ['pointerup', 'pointercancel']) root.addEventListener(name, () => { this.pointer = undefined; });
    this.render();
    void this.load();
  }
  photoFor(id: string): string | undefined { return this.state.photos[`garment:${id}`]; }
  exportSnapshot() {
    if (!this.ready || this.busy) throw new Error('Private wardrobe is loading or busy. Finish saving, then try again.');
    return structuredClone({
      data: this.state,
      storageWarning: this.notice,
      session: {
        notice: this.notice, error: this.error, message: this.message,
        activeTool: this.tab, boardPositions: this.positions, comparisonOutfit: this.compare,
        editingWearId: this.editId, diaryFavoritesOnly: this.favorites, comparisonEntryIds: this.compareEntries,
        daily: this.daily, inspiration: this.inspiration, inspirationResult: this.inspirationResult ?? null,
        capsule: this.capsule ?? null, capsuleName: this.capsuleName,
        purchase: this.purchase ?? null, purchaseCandidate: this.candidate,
        formDrafts: { ...this.exportDrafts, ...captureFormDrafts(this.root) },
      },
    });
  }
  ratingFor(look: Outfit): { value?: number; ready: boolean; temporary: boolean } {
    return { value: this.state.ratings[outfitKey(look)], ready: this.ready, temporary: !this.canSave || !!this.notice };
  }
  eligibleForToday(look: Outfit): boolean {
    return todayPickCandidates(this.state).some(candidate => outfitKey(candidate) === outfitKey(look));
  }
  async pickToday(previous?: Outfit) {
    if (!this.ready || this.busy) throw new Error('Private ratings are loading or busy. Try again when they finish.');
    if (!this.ratingsReadable) throw new Error('Your saved ratings could not be read or changed in another tab. Reload or restore a private backup before requesting a pick.');
    let result: (ReturnType<typeof pickForToday> & { warning: string }) | undefined;
    await this.run(async () => {
      const date = today(), selection = pickForToday(this.state, date, previous);
      if (selection.look) {
        const next = structuredClone(this.state);
        recordTodayPick(next, date, selection.look);
        await this.commit(next, 'Recommendation history updated');
        if (!this.ratingsReadable) throw new Error('Another tab changed your private wardrobe. Reload before requesting a pick so your latest ratings are respected.');
      }
      result = { ...selection, warning: this.notice || (!this.canSave ? 'Private ratings and recommendation history are available for this visit only.' : '') };
    });
    if (!result) throw new Error(this.error || 'A recommendation could not be prepared.');
    return result;
  }
  async rate(look: Outfit, value?: number): Promise<{ saved: boolean; message: string }> {
    if (!this.ready || this.busy) throw new Error('Private wardrobe is loading or busy. Try again when it finishes.');
    let result: { saved: boolean; message: string } | undefined;
    await this.run(async () => {
      const next = structuredClone(this.state);
      rateOutfit(next, look, value);
      await this.commit(next, value === undefined ? 'Your rating removed' : `Your rating ${value}/5 kept`);
      result = { saved: this.canSave && !this.notice, message: this.notice || this.message };
    });
    if (!result) throw new Error(this.error || 'Your rating could not be saved.');
    return result;
  }
  private scores(look: Outfit): string {
    return `<div class="score-pair">${scoreBadge(look)}${personalRatingBadge(look, this.ratingFor(look))}</div>`;
  }
  refresh(): void { if (this.ready) this.render(); }
  private async load(): Promise<void> {
    try { this.state = await readLife(); this.canSave = true; this.ratingsReadable = true; }
    catch (error) {
      console.warn('Private wardrobe could not be loaded.', error);
      this.notice = 'Private storage could not be opened or read. Existing data was not replaced. Tools work for this visit only; download a private backup before leaving. Restore a valid backup to recover.';
    }
    this.ready = true; this.render(); this.changed();
  }
  private async run(task: () => Promise<void>): Promise<void> {
    if (this.busy || !this.ready) return;
    this.busy = true; this.error = ''; this.message = '';
    this.root.setAttribute('aria-busy', 'true');
    this.root.querySelectorAll('button').forEach(button => { button.disabled = true; });
    try { await task(); }
    catch (error) {
      console.warn('Private wardrobe action failed.', error);
      this.error = error instanceof Error ? error.message : 'The action failed. Nothing was reported as saved.';
    } finally { this.busy = false; this.render(); }
  }
  private async commit(next: LifeState, verb: string): Promise<void> {
    validateLife(next);
    if (this.canSave) {
      try {
        this.state = await writeLife(next, this.state.revision);
        this.notice = ''; this.message = `${verb} in this browser.`;
      } catch (error) {
        console.warn('Private wardrobe could not be saved.', error);
        this.state = next;
        this.notice = `Not saved: ${error instanceof Error ? error.message : 'Private storage is unavailable or full.'} Changes are for this visit only. Download a private backup before leaving.`;
        if (error instanceof Error && error.message.includes('Another tab')) {
          this.canSave = false; this.ratingsReadable = false;
        }
      }
    } else {
      this.state = next;
      this.message = `${verb} for this visit only, not saved. Download a private backup.`;
    }
    this.changed();
  }
  private photo(id: string, alt: string): string {
    const data = this.photoFor(id);
    return `<span class="tool-image image-frame${!data && wardrobe.some(garment => garment.id === id) ? ' garment-product' : ''}"><img src="${data ?? editorialAsset(garmentImageName(id))}" alt="${escape(alt)}" loading="lazy"><span class="image-failure" hidden>Image unavailable. ${escape(alt)}</span></span>`;
  }
  private look(look: Outfit): string {
    return `<div class="tool-look">${[look.topId, look.bottomId].map(id => `<figure>${this.photo(id, getGarment(id).name)}<figcaption>${escape(getGarment(id).name)}<small>${this.photoFor(id) ? 'Your local photo' : 'Generated approximation'}</small></figcaption></figure>`).join('')}</div>${this.scores(look)}${outfitUsesReference(look) ? '<p class="small-muted">Historical reference / not an owned outfit identity.</p>' : describeOutfit(look).status !== 'recommended' ? '<p class="small-muted">Manual study / not a current recommendation.</p>' : ''}`;
  }
  private select(category: 'top' | 'bottom', name: string, selected: string, id = name): string {
    const items = [...wardrobe.filter(g => g.category === category), ...historicalGarments.filter(g => g.id === selected && g.category === category),
      ...(category === 'top' && selected === shortSleeveReference.id ? [shortSleeveReference] : [])];
    return `<select name="${name}" id="${id}">${items.map(g => `<option value="${g.id}" ${selected === g.id ? 'selected' : ''}>${g.name}</option>`).join('')}</select>`;
  }
  private combinationDetails(): void {
    for (const formId of ['diary-form', 'plan-form']) {
      const top = this.root.querySelector<HTMLSelectElement>(`#${formId} select[name=topId]`);
      if (!top) continue;
      const look = formId === 'diary-form' ? this.state.diary.find(e => e.id === this.editId) ?? this.current() : this.current();
      const details = document.createElement('span');
      details.innerHTML = `<input type="hidden" name="shortSleeveColor" value="${look.shortSleeveColor ?? ''}"><input type="hidden" name="layered" value="${look.layered === undefined ? '' : String(look.layered)}"><input type="hidden" name="tuck" value="${look.tuck ?? ''}">${outfitUsesReference(look) || look.tuck ? `<span class="small-muted">${escape(outfitLabel(look))}.${outfitUsesReference(look) ? ' References do not establish ownership.' : ''}</span>` : ''}`;
      top.closest('label')!.append(details);
    }
    for (const entry of this.state.diary) {
      const heading = this.root.querySelector(`[data-entry="${CSS.escape(entry.id)}"] h4`);
      if (heading) {
        heading.textContent = outfitLabel(entry);
        heading.insertAdjacentHTML('afterend', this.scores(entry));
      }
    }
    for (const [actionName, entries] of [
      ['load-board', this.state.boards], ['delete-plan', this.state.plans],
    ] as const) {
      for (const entry of entries) {
        const key = 'id' in entry ? entry.id : entry.date;
        const summary = this.root.querySelector(`[data-action="${actionName}"][data-id="${CSS.escape(key)}"]`)?.closest('.tool-row')?.querySelector('span');
        if (summary) {
          summary.textContent = outfitLabel(entry);
          summary.insertAdjacentHTML('afterend', this.scores(entry));
        }
      }
    }
  }
  private photoForm(): string {
    return `<details class="tool-details"><summary>Use your actual garment photographs</summary><p>Photograph each garment against a plain background. Crop beforehand if useful; no automatic background removal or fabricated fabric. Pictures are resized locally and never sent to the site owner.</p><form id="garment-photo-form" class="tool-form"><label>Garment<select name="garment">${wardrobe.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}</select></label><label>Garment photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label><button class="primary-button">Keep garment photo locally</button></form><div class="tool-actions">${wardrobe.filter(g => this.photoFor(g.id)).map(g => action('remove-photo', `Remove local ${g.name} photo`, `garment:${g.id}`)).join('')}</div></details>`;
  }
  private boardView(): string {
    const look = this.current();
    return `<div class="tool-spread"><section><p class="eyebrow">02 / THE OUTFIT BOARD</p><h3>Compose, don't guess.</h3><p>Drag the pieces, or focus one and use arrow keys (Shift for larger steps). This is a garment board, not on-body drape.</p><div class="tool-fields"><label>Board top${this.select('top', 'boardTop', look.topId, 'board-top')}</label><label>Board trousers${this.select('bottom', 'boardBottom', look.bottomId, 'board-bottom')}</label></div><div class="board-stage" aria-label="Interactive outfit board">${[look.topId, look.bottomId].map((id, i) => `<button type="button" class="board-piece" data-piece="${i}" draggable="true" style="left:${this.positions[i * 2]}%;top:${this.positions[i * 2 + 1]}%" aria-label="Move ${getGarment(id).name} with arrow keys">${this.photo(id, getGarment(id).name)}</button>`).join('')}</div><p id="board-position" class="small-muted" role="status">Two independent photographed pieces; no invented body.</p><form id="board-form" class="tool-form"><label>Board name<input name="name" maxlength="100" required value="A considered pairing"></label><button class="primary-button">Save this board</button></form></section><section><p class="eyebrow">SIDE BY SIDE</p><h3>A second opinion.</h3><div class="tool-fields"><label>Compare top${this.select('top', 'compareTop', this.compare.topId, 'compare-top')}</label><label>Compare trousers${this.select('bottom', 'compareBottom', this.compare.bottomId, 'compare-bottom')}</label></div><div class="board-comparison"><div><h4>On your board</h4>${this.look(look)}</div><div><h4>Alternative</h4>${this.look(this.compare)}</div></div>${action('use-comparison', 'Use the alternative')}<h4>Saved boards (${this.state.boards.length}/30)</h4>${this.state.boards.map(b => `<article class="tool-row"><strong>${escape(b.name)}</strong><span>${getGarment(b.topId).name} / ${getGarment(b.bottomId).name}</span><div>${action('load-board', 'Open board', b.id)}${action('delete-board', 'Delete board', b.id)}</div></article>`).join('') || '<p>No saved boards yet.</p>'}</section></div>${this.photoForm()}`;
  }
  private diaryView(): string {
    const entry = this.state.diary.find(e => e.id === this.editId);
    const look = entry ?? this.current();
    const entries = this.state.diary.filter(e => !this.favorites || e.favorite).sort((a, b) => b.date.localeCompare(a.date));
    const photographed = this.state.diary.filter(e => e.photo);
    return `<p class="eyebrow">03 / YOUR ACTUAL-WEAR ARCHIVE</p><h3>The proof is personal.</h3><p>Log what you actually wore. Only your own supplied wearing photos appear here; generated models never stand in for you. Photos stay in this browser.</p><form id="diary-form" class="tool-form tool-fields"><label>Wear date<input name="date" type="date" required max="${today()}" value="${entry?.date ?? today()}"></label><label>Occasion<input name="occasion" maxlength="100" value="${escape(entry?.occasion ?? '')}" placeholder="A walk, work, dinner..."></label><label>Worn top${this.select('top', 'topId', look.topId)}</label><label>Worn trousers${this.select('bottom', 'bottomId', look.bottomId)}</label><label class="tool-wide">What worked / what to change<textarea name="note" maxlength="1200">${escape(entry?.note ?? '')}</textarea></label><label>Verdict<select name="verdict">${['again', 'adjust', 'avoid'].map(v => `<option ${v === entry?.verdict ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label>Actual-wear photo (optional)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="primary-button">${entry ? 'Update wear entry' : 'Log this wear'}</button>${entry ? action('cancel-edit', 'Cancel editing') : ''}</form><label class="tool-check"><input id="diary-favorites" type="checkbox" ${this.favorites ? 'checked' : ''}> Favourites only</label><div class="tool-card-grid">${entries.map(e => `<article class="tool-card" data-entry="${e.id}">${e.photo ? `<img class="wear-photo" src="${this.state.photos[e.photo]}" alt="Your local wearing photograph for ${e.date}">` : '<div class="photo-empty">Logged wear. No actual-wear photo supplied.</div>'}<p class="eyebrow">${e.date} / ${escape(e.occasion || 'Unspecified occasion')}</p><h4>${getGarment(e.topId).name} + ${getGarment(e.bottomId).name}</h4><p class="user-note">${escape(e.note)}</p><p>Verdict: ${e.verdict}${e.favorite ? ' / Favourite' : ''}</p><div class="tool-actions">${action('favorite', e.favorite ? 'Unfavourite' : 'Favourite', e.id)}${action('edit-wear', 'Edit entry', e.id)}${action('avoid-wear', 'Avoid this pairing', e.id)}${action('delete-wear', 'Delete wear entry', e.id)}</div></article>`).join('') || '<p>No wear entries match. Nothing is invented to fill this diary.</p>'}</div><h4>Compare actual photographs</h4><div class="actual-comparison">${[0, 1].map(i => {
      const selected = photographed.find(e => e.id === this.compareEntries[i]);
      return `<section><label>Comparison ${i + 1}<select id="compare-entry-${i}"><option value="">Choose a photographed entry</option>${photographed.map(e => `<option value="${e.id}" ${selected?.id === e.id ? 'selected' : ''}>${e.date} / ${escape(e.occasion || getGarment(e.topId).name)}</option>`).join('')}</select></label>${selected?.photo ? `<img class="wear-photo" src="${this.state.photos[selected.photo]}" alt="Selected actual-wear photo ${i + 1}">` : '<p>Choose an entry with a real photograph.</p>'}</section>`;
    }).join('')}</div>${this.compareEntries.map((id, i) => {
      const selected = photographed.find(e => e.id === id);
      return selected?.note ? `<h4>Comparison ${i + 1} notes</h4><p>${escape(selected.note)}</p>` : '';
    }).join('')}`;
  }
  private dailyView(): string {
    const choices = dailyLooks(this.state, this.daily.date, this.daily.mood, this.daily.avoid);
    return `<p class="eyebrow">04 / A PRACTICAL DAILY EDIT</p><h3>Get dressed for a real day.</h3><p>Availability, your recorded wears and explicit dislikes guide these authored pairings. No AI call, inferred weather, comfort rating or dress-code guarantee.</p><form id="daily-form" class="tool-form tool-fields"><label>Day to dress for<input name="date" type="date" required value="${this.daily.date}"></label><label>Style direction<select name="mood">${[['all', 'Any style'], ['everyday', 'Everyday easy'], ['minimal', 'Minimal / quiet'], ['statement', 'Statement / evening']].map(([v, label]) => `<option value="${v}" ${v === this.daily.mood ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Weather you expect<select name="weather">${['mild', 'hot', 'cool', 'rain'].map(v => `<option ${v === this.daily.weather ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="tool-check"><input name="avoid" type="checkbox" ${this.daily.avoid ? 'checked' : ''}> Avoid the last recorded or planned top</label><button class="primary-button">Find my daily outfit</button></form><p class="tool-callout">${this.daily.weather === 'hot' ? 'All owned tops are long-sleeved. Breathability and heat comfort are unknown; this collection may not meet a hot-day need.' : this.daily.weather === 'rain' ? 'No confirmed waterproof layer or footwear is in the inventory. These pairings are not rain protection.' : this.daily.weather === 'cool' ? 'Warmth ratings and a coat are not confirmed. Add appropriate protection yourself.' : 'Weather is your manual context, not a forecast. Material and comfort remain unverified.'}</p><div class="tool-card-grid">${choices.slice(0, 3).map((l, i) => `<article class="tool-card">${this.look(l)}<p class="eyebrow">${i === 0 ? 'FIRST PICK' : 'ANOTHER POSSIBILITY'}</p><h4>${l.title}</h4><p>${l.reason}</p><p>Both pieces are available, this pairing is not blocked, and less-recorded tops take priority.</p><div class="tool-actions">${action('daily-use', 'Use on outfit desk', outfitKey(l))}${action('daily-wear', 'Wore it on this date', outfitKey(l))}${action('skip', 'Not today', outfitKey(l))}${action('block', 'Never suggest this pair', outfitKey(l))}</div></article>`).join('') || '<p class="tool-callout">No pairing meets these constraints. Return laundry, allow the previous top, restore skipped ideas or choose another style. No excluded outfit is silently substituted.</p>'}</div>${action('reset-skips', 'Restore skipped ideas for this date')}<details class="tool-details" open><summary>Laundry and pairing preferences</summary><div class="laundry-grid">${wardrobe.map(g => `<label class="tool-check"><input type="checkbox" data-laundry="${g.id}" ${this.state.laundry.includes(g.id) ? 'checked' : ''}> ${g.name} is in laundry</label>`).join('')}</div><p>Unavailable pieces are excluded from daily, inspiration and new capsule suggestions. Recording a wear does not automatically mark clothing dirty.</p>${this.state.blocked.map(k => `<div class="tool-row"><span>${escape(k)}</span>${action('unblock', 'Allow pairing again', k)}</div>`).join('') || '<p>No pairings are blocked.</p>'}</details><h4>Your calendar</h4><p>Plans are not actual wear records. Use the date's replacement checkbox before overwriting an existing plan.</p><form id="plan-form" class="tool-form tool-fields"><label>Plan date<input name="date" type="date" required value="${this.daily.date}"></label><label>Plan note<input name="note" maxlength="1200"></label><label>Planned top${this.select('top', 'topId', this.current().topId)}</label><label>Planned trousers${this.select('bottom', 'bottomId', this.current().bottomId)}</label><label class="tool-check"><input name="replace" type="checkbox"> Replace an existing plan for this date</label><button class="primary-button">Add outfit to calendar</button></form>${this.state.plans.slice().sort((a, b) => a.date.localeCompare(b.date)).map(p => `<article class="tool-row"><strong>${p.date}</strong><span>${getGarment(p.topId).name} / ${getGarment(p.bottomId).name}</span><p>${escape(p.note)}</p>${action('delete-plan', 'Remove plan', p.date)}</article>`).join('')}`;
  }
  private inspirationView(): string {
    if (this.inspirationResult) this.inspirationResult = matchInspiration(this.state, this.inspiration.top, this.inspiration.bottom, this.inspiration.shape, this.inspiration.brief);
    const presets = [['soft', 'Lilac & black contrast'], ['contrast', 'White & black contrast'], ['warm', 'Warm neutrals'], ['red', 'Brick-red statement']];
    return `<p class="eyebrow">05 / INSPIRED, NOT COPIED</p><h3>Make the reference yours.</h3><p>A transparent local palette-and-cut matcher, not image understanding. Your brief flags a small documented list of missing item words; choose colours and silhouette yourself.</p><div class="tool-actions">${presets.map(([id, name]) => action('preset', name, id)).join('')}</div><form id="reference-form" class="tool-form"><label>Inspiration photograph (optional, local only)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label><button class="secondary-button">Extract local colour swatches</button></form>${this.state.photos.reference ? `<div class="reference-study"><img src="${this.state.photos.reference}" alt="Your local inspiration reference"><div><p>Frequent colours across the whole image, including its background. These are not detected garment colours. Copy a swatch into either editable colour field.</p><div class="swatches">${this.state.referenceColors.map(c => `<span><i style="background:${c}"></i>${c}</span>`).join('')}</div>${action('remove-photo', 'Remove reference', 'reference')}</div></div>` : ''}<form id="inspiration-form" class="tool-form tool-fields"><label>Reference top colour<input name="top" type="color" value="${this.inspiration.top}"></label><label>Reference trouser colour<input name="bottom" type="color" value="${this.inspiration.bottom}"></label><label>Silhouette direction<select name="shape"><option value="relaxed" ${this.inspiration.shape === 'relaxed' ? 'selected' : ''}>Relaxed / no extra constraint</option><option value="utility" ${this.inspiration.shape === 'utility' ? 'selected' : ''}>Utility trouser detail</option></select></label><label>Style brief / required extra items<textarea name="brief" maxlength="1200" placeholder="For example: lilac, relaxed denim, blazer and boots">${escape(this.inspiration.brief)}</textarea></label><button class="primary-button">Recreate with owned pieces</button></form>${this.inspirationResult ? `<div class="tool-callout"><strong>Missing if required by your brief:</strong> ${escape(this.inspirationResult.missing.join(', ') || 'No listed item keyword found. This is not proof that your whole reference is covered.')}<p>Keyword list: blazer, coat, jacket, dress, skirt, shorts, shoes, boots, knitwear, bag, belt. No accessory is inferred as owned.</p></div><div class="tool-card-grid">${this.inspirationResult.matches.map(l => `<article class="tool-card">${this.look(l)}<h4>${l.title}</h4><p><strong>Owned:</strong> both pieces above. <strong>Approximate substitute:</strong> the requested palette and silhouette, not the exact reference construction or styling.</p>${action('inspiration-use', 'Put this match on my board', outfitKey(l))}</article>`).join('') || '<p>No available unblocked pairings. Check laundry and pairing preferences.</p>'}</div>` : ''}`;
  }
  private capsuleView(): string {
    return `<p class="eyebrow">06 / PACK LESS, WEAR MORE</p><h3>A considered small suitcase.</h3><p>Exact search over ${wardrobe.length} owned garments. The illustrated outer tee and sneakers are reference styling, not packed inventory. Per-top and per-trouser wear budgets apply to the whole trip; no laundry, climate performance or accessories are assumed.</p><form id="capsule-form" class="tool-form tool-fields"><label>Trip name<input name="name" maxlength="100" required value="${escape(this.capsuleName)}"></label><label>Trip days<input name="days" type="number" min="1" max="14" value="3" required></label><label>Maximum packed garments<input name="limit" type="number" min="2" max="${wardrobe.length}" value="4" required></label><label>Maximum wears per top<input name="topWears" type="number" min="1" max="14" value="1" required></label><label>Maximum wears per trousers<input name="bottomWears" type="number" min="1" max="14" value="3" required></label><label>Trip style<select name="mood"><option value="all">Mixed / any</option><option value="everyday">Everyday easy</option><option value="minimal">Minimal</option><option value="statement">Statement</option></select></label><label class="tool-check"><input name="repeat" type="checkbox"> Allow the identical outfit more than once</label><button class="primary-button">Build my capsule</button></form>${this.capsule ? `<section class="capsule-result"><h4>${escape(this.capsuleName)}: ${this.capsule.outfits.length} of ${this.capsule.requested} days covered</h4><p>${this.capsule.outfits.length < this.capsule.requested ? 'The requested trip cannot be fully covered under these limits. Increase the garment or wear budgets, change the style, or allow repeated outfits.' : 'All requested days have an outfit within the stated wear budgets.'} ${this.capsule.garments.length} packed pieces; ${this.capsule.possible} distinct compatible pairings in the capsule.</p><ul>${this.capsule.garments.map(id => `<li>${getGarment(id).name}</li>`).join('')}</ul><div class="tool-card-grid">${this.capsule.outfits.map((l, i) => `<article class="tool-card"><p class="eyebrow">DAY ${i + 1}</p>${this.look(l)}</article>`).join('')}</div>${this.capsule.outfits.length ? `${action('save-capsule', 'Save packing list')}<form id="capsule-calendar-form" class="tool-form"><label>Trip start date<input name="date" type="date" value="${today()}" required></label><label class="tool-check"><input name="replace" type="checkbox"> Replace calendar plans on these dates</label><button class="secondary-button">Put these days on my calendar</button></form>` : ''}</section>` : ''}<h4>Saved packing snapshots (${this.state.capsules.length}/15)</h4><p>Saved snapshots do not automatically change after laundry or preferences change.</p>${this.state.capsules.map(c => `<article class="tool-row"><h4>${escape(c.name)}</h4><p>${c.garments.map(id => getGarment(id).name).join(' / ')}</p><p>${c.outfits.length} planned outfits.</p>${action('load-capsule', 'Open packing snapshot', c.id)}${action('delete-capsule', 'Delete packing snapshot', c.id)}</article>`).join('')}`;
  }
  private purchaseView(): string {
    return `<p class="eyebrow">07 / BUY LESS, CONSIDER MORE</p><h3>Does it earn its place?</h3><p>Compare a potential top or trousers before buying. This is a local colour/cut check, not an aesthetic score, shopping advert or financial recommendation. Candidates never enter the owned inventory.</p><form id="purchase-form" class="tool-form tool-fields"><label>Potential category<select name="category"><option value="top" ${this.candidate.category === 'top' ? 'selected' : ''}>Top (not owned)</option><option value="bottom" ${this.candidate.category === 'bottom' ? 'selected' : ''}>Trousers (not owned)</option></select></label><label>Candidate colour<input name="color" type="color" value="${this.candidate.color}"></label><label>Candidate cut<select name="model">${[['long-sleeve', 'Long-sleeve top'], ['jeans', 'Wide-leg denim'], ['cargo', 'Cargo trousers'], ['unknown', 'Other / unverified cut']].map(([v, label]) => `<option value="${v}" ${v === this.candidate.model ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>Candidate photo (optional, local only)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="primary-button">Compare before buying</button></form>${this.purchase ? `<div class="tool-callout"><strong>${this.purchase.verdict}</strong><p>${this.purchase.duplicates.length ? `Near-duplicates: ${this.purchase.duplicates.map(g => g.name).join(', ')}.` : 'No near-duplicate colour-and-cut match under this simple rule.'}</p><p>${this.purchase.partners.length} owned opposite-category pieces are listed for manual comparison, not curated recommendations or proven flattering looks. A new SKU does not automatically create a new styling direction.</p></div>${this.state.photos.candidate ? `<figure class="candidate-photo"><img src="${this.state.photos.candidate}" alt="Your local potential-purchase photograph, not owned"><figcaption>Considered purchase only. Not owned.</figcaption>${action('remove-photo', 'Remove candidate photo', 'candidate')}</figure>` : ''}<h4>Owned inventory for manual comparison</h4><div class="tool-card-grid">${this.purchase.partners.map(g => `<figure class="tool-card">${this.photo(g.id, g.name)}<figcaption>${g.name} / owned</figcaption><p>Check this pairing in person; comfort, construction and fabric are unknown.</p></figure>`).join('')}</div>` : ''}`;
  }
  private render(): void {
    const scrollTop = this.root.querySelector<HTMLElement>(`#tool-${this.tab}`)?.scrollTop ?? 0;
    Object.assign(this.exportDrafts, captureFormDrafts(this.root));
    const active = document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement) ? document.activeElement.id : '';
    const drafts = [...this.root.querySelectorAll<HTMLFormElement>('form')].filter(f => !this.resetForms.has(f.id)).map(form => ({
      id: form.id, fields: [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]')].map(input => ({
        name: input.name,
        value: input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked
          : input instanceof HTMLInputElement && input.type === 'file' ? [...(input.files ?? [])] : input.value,
      })),
    }));
    const content = this.ready ? ({
      board: () => this.boardView(), diary: () => this.diaryView(), daily: () => this.dailyView(),
      inspiration: () => this.inspirationView(), capsule: () => this.capsuleView(), purchase: () => this.purchaseView(),
      colour: () => colourGuideView(this.colourContext),
    }[this.tab])() : '<p role="status">Opening your private wardrobe tools...</p>';
    this.root.setAttribute('aria-busy', String(this.busy || !this.ready));
    this.root.innerHTML = `<header class="tools-heading"><p class="eyebrow">THE PRACTICAL EDITION / SEVEN WAYS TO WEAR MORE</p><h2>Your wardrobe,<br><em>in practice.</em></h2><p>No paid API. No new account. No photos sent to a service. The existing fictional editorials stay fixed; actual garment and wearing photographs come from you.</p></header><nav class="tool-tabs" aria-label="Wardrobe tools">${Object.entries(tabs).map(([id, label]) => `<button data-tool="${id}" aria-pressed="${id === this.tab}" ${!this.ready ? 'disabled' : ''}>${label}</button>`).join('')}</nav><p class="notice" role="status" ${this.notice ? '' : 'hidden'}>${escape(this.notice)}</p><p class="tool-error" role="alert" ${this.error ? '' : 'hidden'}>${escape(this.error)}</p><p class="tool-message" role="status" ${this.message ? '' : 'hidden'}>${escape(this.message)}</p><div class="tool-content" id="tool-${this.tab}">${content}</div><details class="tool-details"><summary>Private backup, restore and storage limits</summary><p>These tools use this browser's IndexedDB. They do not sync across devices and can be lost when browser data is cleared. Keep a backup. Up to 40 photos (JPEG/PNG/WebP input, 12 MB and 32 MP each), resized locally to 1,200 pixels and recompressed without original metadata. Capacity also depends on browser quota. Export includes personal images: keep it private. Existing Saved outfits have their separate export.</p><div class="tool-actions">${action('backup', 'Download private tools backup')}</div><form id="restore-form" class="tool-form"><label>Private tools backup file<input name="backup" type="file" accept="application/json,.json" required></label><label class="tool-check"><input name="confirm" type="checkbox" required> Replace this browser's private tools data with this backup (existing Saved outfits and theme are not replaced).</label><button class="secondary-button">Restore private tools backup</button></form></details>`;
    this.combinationDetails();
    for (const draft of drafts) for (const field of draft.fields) {
      const input = this.root.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`#${CSS.escape(draft.id)} [name="${CSS.escape(field.name)}"]`);
      if (!input) continue;
      if (typeof field.value === 'boolean' && input instanceof HTMLInputElement) input.checked = field.value;
      else if (typeof field.value === 'string') input.value = field.value;
      else if (Array.isArray(field.value) && input instanceof HTMLInputElement) {
        const transfer = new DataTransfer(); field.value.forEach(f => transfer.items.add(f)); input.files = transfer.files;
      }
    }
    this.resetForms.clear();
    const toolbar = document.createElement('div'); toolbar.className = 'tool-picker';
    toolbar.innerHTML = `<select id="tool-picker" aria-label="Wardrobe tool">${Object.entries(tabs).map(([id, label]) => `<option value="${id}" ${id === this.tab ? 'selected' : ''}>${label}</option>`).join('')}</select><button type="button" data-open-backup>Backup &amp; restore</button>`;
    this.root.querySelector('.tool-tabs')!.after(toolbar);
    const backupButton = document.createElement('button'); backupButton.type = 'button';
    backupButton.textContent = 'Backup & restore'; backupButton.setAttribute('data-open-backup', '');
    this.root.querySelector('.tool-tabs')!.append(backupButton);
    const contentHost = this.root.querySelector<HTMLElement>('.tool-content')!;
    contentHost.tabIndex = 0;
    contentHost.setAttribute('role', 'region');
    contentHost.setAttribute('aria-label', `${tabs[this.tab]} workspace`);
    const body = document.createElement('div'); body.className = 'tool-body';
    body.append(...contentHost.childNodes); contentHost.append(body);
    this.arrangeWorkspace(body);
    const backup = this.root.querySelector<HTMLElement>(':scope > details')!;
    backup.querySelector('summary')!.id = 'backup-heading';
    backup.querySelector('summary')!.insertAdjacentHTML('afterend', '<p>Personal 1-5 outfit ratings are included in this private backup. Restoring replaces them too; an older backup without ratings restores an unrated wardrobe. Ratings do not alter AI scores or automatically block recommendations.</p>');
    body.append(backup);
    this.root.querySelectorAll('form').forEach(form => { form.noValidate = true; });
    if (active) this.root.querySelector<HTMLElement>(`#${CSS.escape(active)}`)?.focus({ preventScroll: true });
    contentHost.scrollTop = scrollTop;
  }
  private arrangeWorkspace(body: HTMLElement): void {
    if (!this.ready || this.tab === 'colour') return;
    const board = body.querySelector<HTMLElement>('.tool-spread');
    const editor = board?.querySelector<HTMLElement>(':scope > section');
    if (board && editor) {
      board.className = 'board-layout';
      const controls = document.createElement('section'); controls.className = 'tool-controls';
      controls.setAttribute('aria-label', 'Board controls');
      for (const selector of ['.tool-fields', '#board-form', '#board-position']) {
        controls.append(editor.querySelector(selector)!);
      }
      const workbench = document.createElement('div'); workbench.className = 'tool-workbench';
      workbench.append(controls, editor.querySelector('.board-stage')!);
      editor.append(workbench);
      return;
    }
    const forms = {
      diary: ['diary-form'], daily: ['daily-form'],
      inspiration: ['reference-form', 'inspiration-form'],
      capsule: ['capsule-form'], purchase: ['purchase-form'],
    } as const;
    if (!(this.tab in forms)) return;
    const intro = document.createElement('header'); intro.className = 'tool-intro';
    intro.append(...[...body.children].slice(0, 3));
    const controls = document.createElement('section'); controls.className = 'tool-controls';
    controls.setAttribute('aria-label', `${tabs[this.tab]} controls`);
    if (this.tab === 'inspiration') controls.append(body.querySelector(':scope > .tool-actions')!);
    for (const id of forms[this.tab as keyof typeof forms]) controls.append(body.querySelector(`#${id}`)!);
    if (this.tab === 'daily') controls.append(body.querySelector(':scope > .tool-callout')!);
    const results = document.createElement('section'); results.className = 'tool-results';
    results.setAttribute('aria-label', `${tabs[this.tab]} results`);
    results.append(...body.childNodes);
    const workbench = document.createElement('div'); workbench.className = 'tool-workbench';
    workbench.append(controls, results); body.append(intro, workbench);
  }
  private movePiece(piece: number): void {
    for (const axis of [0, 1]) this.positions[piece * 2 + axis] = Math.max(22, Math.min(78, this.positions[piece * 2 + axis]));
    const el = this.root.querySelector<HTMLElement>(`[data-piece="${piece}"]`);
    if (el) { el.style.left = `${this.positions[piece * 2]}%`; el.style.top = `${this.positions[piece * 2 + 1]}%`; }
    const status = this.root.querySelector('#board-position');
    if (status) status.textContent = `Piece ${piece + 1}: ${Math.round(this.positions[piece * 2])}% across, ${Math.round(this.positions[piece * 2 + 1])}% down. Save the board to keep its arrangement.`;
  }
  private place(piece: number, x: number, y: number): void {
    const rect = this.root.querySelector('.board-stage')?.getBoundingClientRect();
    if (!rect) return;
    this.positions[piece * 2] = (x - rect.left) / rect.width * 100;
    this.positions[piece * 2 + 1] = (y - rect.top) / rect.height * 100;
    this.movePiece(piece);
  }
  private async putPhoto(next: LifeState, key: string, image: File): Promise<void> {
    if (!next.photos[key] && Object.keys(next.photos).length >= 40) throw new Error('Photo limit reached (40). Export a private backup, then remove an unneeded photo.');
    const prepared = await preparePhoto(image);
    next.photos[key] = prepared.data;
    if (key === 'reference') next.referenceColors = prepared.colors;
  }
  private findLook(key: string): Outfit {
    const [topId, bottomId] = key.split('--');
    return { topId: getGarment(topId).id, bottomId: getGarment(bottomId).id };
  }
  private async act(name: string, id: string): Promise<void> {
    const next = structuredClone(this.state);
    if (name === 'backup') { downloadJson('valet-private-tools.json', { format: 'valet-private-tools', version: 1, data: this.state }); this.message = 'Private backup download prepared, including personal photos. Store it safely.'; return; }
    if (name === 'use-comparison') { this.choose(this.compare); return; }
    if (name === 'load-board') {
      const b = next.boards.find(b => b.id === id); if (!b) throw new Error('Board no longer exists.');
      this.positions = [...b.positions]; this.choose(b); return;
    }
    if (name === 'delete-board') next.boards = next.boards.filter(b => b.id !== id);
    else if (name === 'remove-photo') {
      delete next.photos[id];
      if (id === 'reference') next.referenceColors = [];
    } else if (name === 'favorite') {
      const entry = next.diary.find(e => e.id === id); if (entry) entry.favorite = !entry.favorite;
    } else if (name === 'edit-wear') { this.editId = id; this.resetForms.add('diary-form'); return; }
    else if (name === 'cancel-edit') { this.editId = ''; this.resetForms.add('diary-form'); return; }
    else if (name === 'delete-wear') {
      const entry = next.diary.find(e => e.id === id); if (entry?.photo) delete next.photos[entry.photo];
      next.diary = next.diary.filter(e => e.id !== id);
      if (this.editId === id) this.editId = '';
    } else if (name === 'avoid-wear') {
      const entry = next.diary.find(e => e.id === id); if (entry) next.blocked = [...new Set([...next.blocked, outfitKey(entry)])];
    } else if (name === 'daily-use' || name === 'inspiration-use') {
      this.choose(this.findLook(id)); if (name === 'inspiration-use') this.tab = 'board'; return;
    } else if (name === 'daily-wear') {
      addWear(next, { ...this.findLook(id), id: crypto.randomUUID(), date: this.daily.date, occasion: 'Daily edit', note: '', verdict: 'again', favorite: false });
    } else if (name === 'skip') {
      next.skipped = next.skipped.filter(s => !(s.date === this.daily.date && s.key === id));
      if (next.skipped.length >= 100) throw new Error('Skip-history limit reached. Restore skipped ideas for an old date first.');
      next.skipped.push({ date: this.daily.date, key: id });
    } else if (name === 'reset-skips') next.skipped = next.skipped.filter(s => s.date !== this.daily.date);
    else if (name === 'block') next.blocked = [...new Set([...next.blocked, id])];
    else if (name === 'unblock') next.blocked = next.blocked.filter(k => k !== id);
    else if (name === 'delete-plan') next.plans = next.plans.filter(p => p.date !== id);
    else if (name === 'preset') {
      const colors: Record<string, [string, string]> = { soft: ['#d3bfdd', '#292b2c'], contrast: ['#eeeef0', '#292b2c'], warm: ['#c4a16d', '#292b2c'], red: ['#b73540', '#292b2c'] };
      [this.inspiration.top, this.inspiration.bottom] = colors[id]; this.inspirationResult = undefined; this.resetForms.add('inspiration-form'); return;
    } else if (name === 'save-capsule') {
      if (!this.capsule?.outfits.length) throw new Error('Build a nonempty capsule first.');
      if (next.capsules.length >= 15) throw new Error('Packing snapshot limit reached (15). Export or remove a snapshot first.');
      next.capsules.unshift({ id: crypto.randomUUID(), name: this.capsuleName, ...structuredClone(this.capsule) });
    } else if (name === 'load-capsule') {
      const c = next.capsules.find(c => c.id === id); if (!c) throw new Error('Packing snapshot no longer exists.');
      this.capsuleName = c.name; this.capsule = { garments: c.garments, outfits: c.outfits, possible: c.possible, requested: c.requested }; return;
    } else if (name === 'delete-capsule') next.capsules = next.capsules.filter(c => c.id !== id);
    else throw new Error('Unknown wardrobe action.');
    await this.commit(next, 'Private wardrobe updated');
  }
  private async submit(name: string, data: FormData): Promise<void> {
    const next = structuredClone(this.state);
    const selected = (): Outfit => {
      const color = field(data, 'shortSleeveColor'), matched = shortSleeveColors.find(c => c.id === color);
      if (color && !matched) throw new Error('Choose a supported short-sleeve colour.');
      const layering = field(data, 'layered');
      if (layering && layering !== 'true' && layering !== 'false') throw new Error('Unsupported outfit composition.');
      const tuck = field(data, 'tuck');
      if (tuck && tuck !== 'untucked' && tuck !== 'tucked') throw new Error('Unsupported shirt styling.');
      const look: Outfit = { topId: field(data, 'topId'), bottomId: field(data, 'bottomId'),
        ...(layering ? { layered: layering === 'true' } : {}),
        ...(matched ? { shortSleeveColor: matched.id } : {}),
        ...(tuck === 'untucked' || tuck === 'tucked' ? { tuck } : {}) };
      if (!validOutfit(look)) throw new Error('Choose a supported top and styling combination. Clear incompatible historical layers or tuck styling before changing sleeve type.');
      return look;
    };
    if (name === 'board-form') {
      if (next.boards.length >= 30) throw new Error('Board limit reached (30). Export or remove an old board first.');
      next.boards.unshift({ ...this.current(), id: crypto.randomUUID(), name: field(data, 'name'), positions: [...this.positions] });
    } else if (name === 'garment-photo-form') {
      const id = getGarment(field(data, 'garment')).id, image = file(data, 'photo');
      if (!image) throw new Error('Choose a garment photograph.');
      await this.putPhoto(next, `garment:${id}`, image);
    } else if (name === 'diary-form') {
      const old = next.diary.find(e => e.id === this.editId), id = old?.id ?? crypto.randomUUID();
      const entry: WearEntry = { ...selected(), id, date: field(data, 'date'), occasion: field(data, 'occasion'), note: field(data, 'note'), verdict: field(data, 'verdict') as WearEntry['verdict'], favorite: old?.favorite ?? false, ...(old?.photo ? { photo: old.photo } : {}) };
      const image = file(data, 'photo');
      if (image) { entry.photo = `wear:${id}`; await this.putPhoto(next, entry.photo, image); }
      next.diary = next.diary.filter(e => e.id !== id);
      addWear(next, entry);
      if (entry.verdict === 'avoid') next.blocked = [...new Set([...next.blocked, outfitKey(entry)])];
      this.editId = ''; this.resetForms.add('diary-form');
    } else if (name === 'daily-form') {
      this.daily = { date: field(data, 'date'), mood: field(data, 'mood') as Mood, weather: field(data, 'weather'), avoid: checked(data, 'avoid') };
      dailyLooks(next, this.daily.date, this.daily.mood, this.daily.avoid); return;
    } else if (name === 'plan-form') {
      const date = field(data, 'date');
      if (!validDate(date)) throw new Error('Choose a valid calendar date.');
      if (next.plans.some(p => p.date === date) && !checked(data, 'replace')) throw new Error('That date already has a plan. Check the replacement option to overwrite it.');
      next.plans = [...next.plans.filter(p => p.date !== date), { ...selected(), date, note: field(data, 'note') }];
    } else if (name === 'reference-form') {
      const image = file(data, 'photo'); if (!image) throw new Error('Choose an inspiration photograph.');
      await this.putPhoto(next, 'reference', image);
    } else if (name === 'inspiration-form') {
      this.inspiration = { top: field(data, 'top'), bottom: field(data, 'bottom'), shape: field(data, 'shape'), brief: field(data, 'brief') };
      this.inspirationResult = matchInspiration(next, this.inspiration.top, this.inspiration.bottom, this.inspiration.shape, this.inspiration.brief); return;
    } else if (name === 'capsule-form') {
      this.capsuleName = field(data, 'name');
      this.capsule = buildCapsule(next, { days: Number(data.get('days')), limit: Number(data.get('limit')), topWears: Number(data.get('topWears')), bottomWears: Number(data.get('bottomWears')), repeat: checked(data, 'repeat'), mood: field(data, 'mood') as Mood }); return;
    } else if (name === 'capsule-calendar-form') {
      if (!this.capsule?.outfits.length) throw new Error('Build a capsule first.');
      const date = field(data, 'date'); if (!validDate(date)) throw new Error('Choose a valid start date.');
      const plans = this.capsule.outfits.map((look, i) => {
        const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i);
        return { ...look, date: d.toISOString().slice(0, 10), note: this.capsuleName };
      });
      if (!checked(data, 'replace') && plans.some(p => next.plans.some(old => old.date === p.date))) throw new Error('At least one trip date is already planned. Choose another start or explicitly allow replacement.');
      next.plans = [...next.plans.filter(p => !plans.some(n => n.date === p.date)), ...plans];
    } else if (name === 'purchase-form') {
      const category = field(data, 'category') as 'top' | 'bottom', model = field(data, 'model');
      if ((category === 'top' && ['jeans', 'cargo'].includes(model)) || (category === 'bottom' && model === 'long-sleeve')) throw new Error('Choose a cut that matches the potential category.');
      this.candidate = { category, color: field(data, 'color'), model };
      this.purchase = assessPurchase(category, this.candidate.color, model);
      const image = file(data, 'photo');
      if (!image) return;
      await this.putPhoto(next, 'candidate', image);
    } else if (name === 'restore-form') {
      if (!checked(data, 'confirm')) throw new Error('Explicit replacement confirmation is required.');
      const backup = file(data, 'backup');
      if (!backup || backup.size > 40 * 1024 * 1024) throw new Error('Choose a private-tools JSON backup under 40 MB.');
      const raw: unknown = JSON.parse(await backup.text());
      if (!raw || typeof raw !== 'object' || !('format' in raw) || raw.format !== 'valet-private-tools' || !('version' in raw) || raw.version !== 1 || !('data' in raw)) throw new Error('Not a supported private-tools backup.');
      const restored = validateLife(raw.data);
      await verifyBackupPhotos(restored);
      this.state = await writeLife(restored, this.state.revision, true);
      this.canSave = true; this.ratingsReadable = true; this.notice = ''; this.message = 'Private tools backup restored in this browser. Existing Saved outfits and theme were not replaced.';
      this.resetForms.add('restore-form');
      this.changed(); return;
    } else throw new Error('Unknown wardrobe form.');
    await this.commit(next, 'Changes kept');
  }
}
