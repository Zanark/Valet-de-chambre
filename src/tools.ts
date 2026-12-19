import { getGarment, outfitLabel, wardrobe, type Outfit, type Recommendation } from './wardrobe';
import { scoreBadge } from './fashion-score';
import { personalRatingBadge } from './personal-ratings';
import { initialLife, outfitKey, pickForToday, rateOutfit, recordTodayPick, today, todayPickCandidates, validateLife, type LifeState } from './life';
import { downloadJson, preparePhoto, readLife, verifyBackupPhotos, writeLife } from './private-store';
import { captureFormDrafts } from './preferences-export';
import { colourContexts, colourGuideView, type ColourContext } from './colour-guide';
import { boardForOutfit, outfitBoard, outfitBoardRecipes } from './outfit-boards';
import { automaticCapsule, compositionIdentity, suggestedRotation, wardrobeInsights, type WardrobeInsight } from './wardrobe-insights';
import './tools.css';

const escape = (v: string): string => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const tabs = { daily: 'For you', diary: 'Your rotation', board: 'Outfit board', inspiration: 'Your taste', capsule: 'Small wardrobe', purchase: 'Wardrobe insights', colour: 'Colour guide' };
type Tab = keyof typeof tabs;
const field = (data: FormData, name: string): string => String(data.get(name) ?? '').trim();
const file = (data: FormData, name: string): File | undefined => {
  const value = data.get(name);
  return value instanceof File && value.size > 0 ? value : undefined;
};
const action = (name: string, label: string, id = ''): string =>
  `<button class="secondary-button" type="button" data-action="${name}" data-id="${escape(id)}">${label}</button>`;

export class WardrobeTools {
  private state = initialLife();
  private tab: Tab = 'daily';
  private colourContext: ColourContext = 'casual';
  private ready = false;
  private ratingsReadable = false;
  private canSave = false;
  private busy = false;
  private notice = '';
  private error = '';
  private message = '';
  private page = 0;
  private resetScroll = false;
  private resetForms = new Set<string>();

  constructor(private root: HTMLElement, private current: () => Outfit,
    private choose: (look: Outfit) => void, private changed: () => void) {
    root.classList.add('automatic-tools');
    root.addEventListener('click', event => {
      const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!target || this.busy) return;
      if (target.hasAttribute('data-open-backup')) {
        const heading = this.root.querySelector<HTMLElement>('#backup-heading');
        const details = heading?.closest('details');
        if (heading && details) {
          details.open = true; heading.scrollIntoView({ block: 'start' }); heading.focus({ preventScroll: true });
        }
        return;
      }
      if (target.dataset.tool && target.dataset.tool in tabs) {
        this.tab = target.dataset.tool as Tab; this.page = 0; this.render();
      }
      if (target.dataset.action) void this.run(() => this.act(target.dataset.action!, target.dataset.id ?? ''));
    });
    root.addEventListener('submit', event => {
      const form = event.target as HTMLFormElement;
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      void this.run(() => this.submit(form.id, data));
    });
    root.addEventListener('change', event => {
      const input = event.target as HTMLSelectElement;
      if (input.id === 'tool-picker' && input.value in tabs) {
        this.tab = input.value as Tab; this.page = 0; this.render();
      } else if (input.id === 'colour-context' && input.value in colourContexts) {
        this.colourContext = input.value as ColourContext; this.render();
      }
    });
    this.render(); void this.load();
  }
  photoFor(id: string): string | undefined { return this.state.photos[`garment:${id}`]; }
  exportSnapshot() {
    if (!this.ready || this.busy) throw new Error('Private wardrobe is loading or busy. Finish saving, then try again.');
    return structuredClone({
      data: this.state, storageWarning: this.notice,
      session: { notice: this.notice, error: this.error, message: this.message, activeTool: this.tab,
        inputPolicy: 'owned-garments-and-outfit-ratings', automatic: true, formDrafts: captureFormDrafts(this.root) },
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
  refresh(): void { if (this.ready) this.render(); }
  rankRecommendations(looks: Recommendation[]): Recommendation[] {
    if (!this.ready) return looks;
    if (!this.ratingsReadable) return [];
    const order = new Map(wardrobeInsights(this.state.ratings).filter(entry => !entry.excluded).map((entry, index) => [entry.key, index]));
    return looks.filter(look => order.has(compositionIdentity(look)))
      .sort((a, b) => order.get(compositionIdentity(a))! - order.get(compositionIdentity(b))!);
  }
  private async load(): Promise<void> {
    try { this.state = await readLife(); this.canSave = true; this.ratingsReadable = true; }
    catch (error) {
      console.warn('Private wardrobe could not be loaded.', error);
      this.notice = 'Private storage could not be opened or read. Existing data was not replaced. New ratings and photos are for this visit only, not saved. Personalised suggestions are paused until you reload or restore a valid private backup.';
    }
    this.ready = true; this.render(); this.changed();
  }
  private async run(task: () => Promise<void>): Promise<void> {
    if (this.busy || !this.ready) return;
    const focused = document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)
      ? document.activeElement : undefined;
    this.busy = true; this.error = ''; this.message = '';
    this.root.setAttribute('aria-busy', 'true');
    this.root.querySelectorAll('button').forEach(button => { button.disabled = true; });
    try { await task(); }
    catch (error) {
      console.warn('Private wardrobe action failed.', error);
      this.error = error instanceof Error ? error.message : 'The action failed. Nothing was reported as saved.';
    } finally {
      this.busy = false;
      this.render(document.activeElement === document.body ? focused : undefined);
    }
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
      this.state = next; this.message = `${verb} for this visit only, not saved. Download a private backup.`;
    }
    this.changed();
  }
  private intro(title: string, description: string): string {
    return `<header class="tool-intro"><p class="eyebrow">ONLY YOUR CLOTHES + YOUR OUTFIT RATINGS</p><h3>${title}</h3><p>${description}</p></header>`;
  }
  private look(look: Outfit): string {
    const recipe = boardForOutfit(look);
    return `${recipe ? outfitBoard(recipe, id => this.photoFor(id)) : '<p class="tool-callout">This historical reference has no owned-garment board. Choose an owned look from For you.</p>'}
      <div class="score-pair">${scoreBadge(look)}${personalRatingBadge(look, this.ratingFor(look))}</div>`;
  }
  private cards(entries: readonly WardrobeInsight[], captions: ReadonlyMap<string, string> = new Map()): string {
    if (!entries.length) return '<p class="tool-callout">No eligible looks in this selection. Your 1-2-star ratings are respected; nothing excluded is silently substituted. You can revise a rating in Your taste.</p>';
    const pages = Math.ceil(entries.length / 6);
    this.page = Math.min(this.page, pages - 1);
    return `<div class="tool-card-grid">${entries.slice(this.page * 6, this.page * 6 + 6).map(entry => `<article class="tool-card" data-outfit="${escape(outfitKey(entry.look))}">
      <p class="eyebrow">${escape(captions.get(entry.key) ?? (entry.rating === undefined ? 'NOT YET RATED' : `YOUR RATING / ${entry.rating} OF 5`))}</p>
      ${this.look(entry.look)}<h4>${escape(outfitLabel(entry.look))}</h4>
      <p>${entry.excluded ? 'Kept here so you can change your rating. Excluded from automatic suggestions.'
        : entry.rating !== undefined ? 'Your explicit outfit rating takes priority over inferred preferences.'
        : entry.relatedRatings ? `Shares pieces with ${entry.relatedRatings} rated look${entry.relatedRatings === 1 ? '' : 's'}. This is a tentative discovery, not a predicted star rating.`
        : 'A starting idea from the existing styling edit. No personal preference is assumed.'}</p>
      ${entry.excluded ? '' : action('open-look', 'Put on outfit board', entry.key)}</article>`).join('')}</div>
      ${pages > 1 ? `<nav class="tool-pages" aria-label="Outfit suggestion pages">${this.page ? action('previous-page', 'Previous looks') : ''}<span>Page ${this.page + 1} of ${pages}</span>${this.page + 1 < pages ? action('next-page', 'More looks') : ''}</nav>` : ''}`;
  }
  private view(): string {
    if (this.tab === 'colour') return colourGuideView(this.colourContext);
    if (this.tab === 'board') return `${this.intro('Your current outfit, clearly.', 'A photographic arrangement of the selected owned pieces, including every layer. This is not an on-body try-on. Browse or rate looks; no board names or logging required.')}<section class="automatic-board">${this.look(this.current())}</section>`;
    if (!this.ratingsReadable) return `${this.intro('Your saved ratings need attention.', 'Personalised suggestions are paused because your ratings could not be read safely. Reload or use Backup & restore; existing records have not been replaced.')}`;
    const entries = wardrobeInsights(this.state.ratings), eligible = entries.filter(entry => !entry.excluded);
    const rated = entries.filter(entry => entry.rating !== undefined);
    if (this.tab === 'daily') return `${this.intro('Good outfits. No homework.', `Ready from your owned clothes${rated.length ? ` and ${rated.length} rated styling combinations` : ', even before your first rating'}. Your 4-5-star looks lead; 3-star looks remain eligible, followed by tentative discoveries. Rate an outfit whenever you feel like it. No weather, wear or laundry forms.`)}
      <section class="tool-results" aria-label="For you results">${this.cards(eligible)}</section>`;
    if (this.tab === 'diary') {
      const rotation = suggestedRotation(entries, today());
      const captions = new Map(rotation.map(day => [day.entry.key, `${day.date} / SUGGESTED${day.repeated ? ' / REPEAT' : ''}`]));
      return `${this.intro('A rotation, not a wear diary.', 'Seven suggested days, generated automatically from your clothes and ratings. You never need to log what you wore. This is not a saved calendar, a cleanliness check or evidence of actual wear; it refreshes as your ratings or the date change.')}
        <section class="tool-results" aria-label="Suggested rotation">${rotation.length ? `<div class="tool-card-grid">${rotation.map(day => `<article class="tool-card" data-outfit="${escape(outfitKey(day.entry.look))}"><p class="eyebrow">${day.date} / SUGGESTED${day.repeated ? ' / REPEATED IDEA' : ''}</p>${this.look(day.entry.look)}<h4>${escape(outfitLabel(day.entry.look))}</h4><p>${day.repeated ? 'The eligible pool is small, so this suggestion repeats. No actual wear is assumed.' : 'An idea for this day, not a record of what you wore.'}</p>${action('open-look', 'Put on outfit board', day.entry.key)}</article>`).join('')}</div>` : this.cards([], captions)}</section>
        <details class="tool-details"><summary>Previously issued Today&apos;s Picks (${this.state.recommendationHistory.length})</summary><p>These are only suggestions you requested, never wear records.</p>${this.state.recommendationHistory.slice().sort((a, b) => b.date.localeCompare(a.date)).map(item => `<p>${item.date} / ${escape(item.key)}</p>`).join('') || '<p>No issued suggestions have been recorded.</p>'}</details>`;
    }
    if (this.tab === 'inspiration') return `${this.intro('Your taste, without a questionnaire.', `${rated.length} owned styling combinations rated. Whole-outfit ratings do not prove that you like or dislike a garment, colour, body type or skin undertone. Low-rated looks remain editable; fashion scores are unchanged. Where legacy keys describe the same pieces and hem, the lowest rating controls suggestions. Exact original ratings remain in your private data.`)}
      ${rated.length ? `<section class="tool-results" aria-label="Your rated outfits">${this.cards(rated.slice().sort((a, b) => b.rating! - a.rating! || a.key.localeCompare(b.key)))}</section>`
        : '<p class="tool-callout">No outfit ratings yet. Start with any look in For you; until then the site uses its existing authored styling edit, not invented personal preferences.</p>'}`;
    if (this.tab === 'capsule') {
      const capsule = automaticCapsule(entries);
      return `${this.intro('A small wardrobe, already worked out.', 'An automatic mix-and-match edit of up to four owned pieces, starting with your highest-ranked eligible look. No trip dates, packing budgets or wear counts. It is not a claim about weather, trip coverage or how often clothes can be worn.')}
        <p class="tool-callout">${capsule.garmentIds.length} owned pieces / ${capsule.garmentSets} garment combinations / ${capsule.outfits.length} supported styling options, including hems.</p>
        <ul class="automatic-piece-list">${capsule.garmentIds.map(id => `<li>${escape(getGarment(id).name)}</li>`).join('')}</ul><section class="tool-results" aria-label="Automatic mini-capsule">${this.cards(capsule.outfits)}</section>`;
    }
    const recipes = outfitBoardRecipes();
    return `${this.intro('Use what you already own.', 'A wardrobe overview, not a shopping questionnaire. Coverage is calculated from owned pieces; rating gaps are opportunities to learn your taste, not evidence that you need to buy anything.')}
      <div class="automatic-stats"><p><strong>${wardrobe.length}</strong> owned garments</p><p><strong>${recipes.length}</strong> photographic styling boards</p><p><strong>${entries.length}</strong> supported rating identities</p><p><strong>${entries.length - rated.length}</strong> styling combinations not yet rated</p></div>
      <p>Some extra layer recipes are board-only and do not yet support personal ratings or saved outfit identities. They remain available in All outfits; this tool does not invent keys or scores for them.</p>
      <h4>A few new combinations to discover</h4><section class="tool-results" aria-label="Unrated discoveries">${this.cards(eligible.filter(entry => entry.rating === undefined))}</section>`;
  }
  private maintenance(): string {
    return `<details class="tool-details"><summary>Garment photographs (optional)</summary><p>These replace pictures of existing owned garments only. New inventory is added through the wardrobe-update workflow. Your photos are resized locally and never uploaded.</p>
      <form id="garment-photo-form" class="tool-form"><label>Garment<select name="garment">${wardrobe.map(g => `<option value="${g.id}">${escape(g.name)}</option>`).join('')}</select></label><label>Garment photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label><button class="primary-button">Keep garment photo locally</button></form>
      <div class="tool-actions">${wardrobe.filter(g => this.photoFor(g.id)).map(g => action('remove-photo', `Remove local ${g.name} photo`, `garment:${g.id}`)).join('')}</div></details>
      <details class="tool-details" data-maintenance="backup"><summary id="backup-heading">Private backup, restore and storage limits</summary><p>Optional recovery, not a daily chore. Ratings and photos stay in this browser&apos;s IndexedDB, do not sync and can be lost when browser data is cleared. Personal 1-5 ratings and all legacy diary, laundry, blocked-pair, calendar, board, reference and capsule records are retained in backups. Legacy records no longer guide automatic suggestions.</p>
      <p>Up to 40 photos; JPEG/PNG/WebP input, 12 MB and 32 MP each, resized locally to 1,200 pixels and recompressed without original metadata. Browser quota still applies. Backups include personal images: keep them private. Existing Saved outfits have their separate export.</p>
      <div class="tool-actions">${action('backup', 'Download private tools backup')}</div>
      <form id="restore-form" class="tool-form"><label>Private tools backup file<input name="backup" type="file" accept="application/json,.json" required></label><label class="tool-check"><input name="confirm" type="checkbox" required> Replace this browser&apos;s private tools data, including ratings, with this backup (Saved outfits and theme are not replaced).</label><button class="secondary-button">Restore private tools backup</button></form></details>`;
  }
  private render(focusOrigin?: HTMLElement): void {
    const contentBefore = this.root.querySelector<HTMLElement>(`#tool-${this.tab}`);
    const scrollTop = this.resetScroll ? 0 : contentBefore?.scrollTop ?? 0;
    this.resetScroll = false;
    const openDetails = [...this.root.querySelectorAll<HTMLDetailsElement>('details[open]')].map(details => details.querySelector('summary')?.textContent);
    const focused = focusOrigin ?? (document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement) ? document.activeElement : undefined);
    const active = focused?.id;
    const activeButton = focused instanceof HTMLButtonElement ? { tool: focused.dataset.tool, action: focused.dataset.action, id: focused.dataset.id ?? '' } : undefined;
    const drafts = [...this.root.querySelectorAll<HTMLFormElement>('form')].filter(form => !this.resetForms.has(form.id)).map(form => ({
      id: form.id, fields: [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]')].map(input => ({
        name: input.name, value: input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked
          : input instanceof HTMLInputElement && input.type === 'file' ? [...(input.files ?? [])] : input.value,
      })),
    }));
    this.root.setAttribute('aria-busy', String(this.busy || !this.ready));
    this.root.innerHTML = `<header class="tools-heading"><p class="eyebrow">YOUR WARDROBE / ON AUTOPILOT</p><h2>Only clothes.<br><em>Only ratings.</em></h2><p>No diary, questionnaires or routine admin. The tools do the rest, without claiming to know what you wore.</p></header>
      <nav class="tool-tabs" aria-label="Wardrobe tools">${Object.entries(tabs).map(([id, label]) => `<button data-tool="${id}" aria-pressed="${id === this.tab}" ${!this.ready ? 'disabled' : ''}>${label}</button>`).join('')}<button type="button" data-open-backup>Backup &amp; restore</button></nav>
      <div class="tool-picker"><select id="tool-picker" aria-label="Wardrobe tool">${Object.entries(tabs).map(([id, label]) => `<option value="${id}" ${id === this.tab ? 'selected' : ''}>${label}</option>`).join('')}</select><button type="button" data-open-backup>Backup &amp; restore</button></div>
      <p class="notice" role="status" ${this.notice ? '' : 'hidden'}>${escape(this.notice)}</p><p class="tool-error" role="alert" ${this.error ? '' : 'hidden'}>${escape(this.error)}</p><p class="tool-message" role="status" ${this.message ? '' : 'hidden'}>${escape(this.message)}</p>
      <div class="tool-content" id="tool-${this.tab}" tabindex="0" role="region" aria-label="${tabs[this.tab]} workspace"><div class="tool-body">${this.ready ? this.view() : '<p role="status">Opening your private wardrobe tools...</p>'}${this.ready ? this.maintenance() : ''}</div></div>`;
    for (const piece of this.root.querySelectorAll<HTMLElement>('[data-board-piece]')) {
      if (!this.photoFor(piece.dataset.boardPiece!)) piece.querySelector('.board-piece-photo')!.classList.add('garment-product');
    }
    for (const draft of drafts) for (const saved of draft.fields) {
      const input = this.root.querySelector<HTMLInputElement | HTMLSelectElement>(`#${CSS.escape(draft.id)} [name="${CSS.escape(saved.name)}"]`);
      if (!input) continue;
      if (typeof saved.value === 'boolean' && input instanceof HTMLInputElement) input.checked = saved.value;
      else if (typeof saved.value === 'string') input.value = saved.value;
      else if (Array.isArray(saved.value) && input instanceof HTMLInputElement) {
        const transfer = new DataTransfer(); saved.value.forEach(value => transfer.items.add(value)); input.files = transfer.files;
      }
    }
    for (const details of this.root.querySelectorAll<HTMLDetailsElement>('details')) {
      if (openDetails.includes(details.querySelector('summary')?.textContent)) details.open = true;
    }
    this.resetForms.clear();
    if (active) this.root.querySelector<HTMLElement>(`#${CSS.escape(active)}`)?.focus({ preventScroll: true });
    else if (activeButton) {
      const replacement = activeButton.tool
        ? this.root.querySelector<HTMLElement>(`[data-tool="${CSS.escape(activeButton.tool)}"]`)
        : activeButton.action ? this.root.querySelector<HTMLElement>(`[data-action="${CSS.escape(activeButton.action)}"][data-id="${CSS.escape(activeButton.id)}"]`) : undefined;
      (replacement ?? this.root.querySelector<HTMLElement>('.tool-content'))?.focus({ preventScroll: true });
    }
    this.root.querySelector<HTMLElement>('.tool-content')!.scrollTop = scrollTop;
  }
  private async act(name: string, id: string): Promise<void> {
    if (name === 'next-page' || name === 'previous-page') {
      this.page = Math.max(0, this.page + (name === 'next-page' ? 1 : -1)); this.resetScroll = true; return;
    }
    if (name === 'open-look') {
      const entry = wardrobeInsights(this.state.ratings).find(entry => entry.key === id && !entry.excluded);
      if (!entry || !this.ratingsReadable) throw new Error('This suggestion is no longer available. Reload your ratings before choosing it.');
      this.choose(entry.look); this.tab = 'board'; this.page = 0; return;
    }
    if (name === 'backup') {
      downloadJson('valet-private-tools.json', { format: 'valet-private-tools', version: 1, data: this.state });
      this.message = 'Private backup download prepared, including personal photos and legacy records. Store it safely.'; return;
    }
    if (name === 'remove-photo' && wardrobe.some(garment => `garment:${garment.id}` === id)) {
      const next = structuredClone(this.state); delete next.photos[id];
      await this.commit(next, 'Garment photo removed'); return;
    }
    throw new Error('Unknown wardrobe action.');
  }
  private async submit(name: string, data: FormData): Promise<void> {
    if (name === 'garment-photo-form') {
      const id = field(data, 'garment'), image = file(data, 'photo');
      if (!wardrobe.some(garment => garment.id === id)) throw new Error('Choose an owned garment.');
      if (!image) throw new Error('Choose a garment photograph.');
      const next = structuredClone(this.state), key = `garment:${id}`;
      if (!next.photos[key] && Object.keys(next.photos).length >= 40) throw new Error('Photo limit reached (40). Export a private backup before removing an unneeded photo.');
      next.photos[key] = (await preparePhoto(image)).data;
      await this.commit(next, 'Garment photo kept'); this.resetForms.add(name); return;
    }
    if (name === 'restore-form') {
      if (data.get('confirm') !== 'on') throw new Error('Explicit replacement confirmation is required.');
      const backup = file(data, 'backup');
      if (!backup || backup.size > 40 * 1024 * 1024) throw new Error('Choose a private-tools JSON backup under 40 MB.');
      const raw: unknown = JSON.parse(await backup.text());
      if (!raw || typeof raw !== 'object' || !('format' in raw) || raw.format !== 'valet-private-tools' || !('version' in raw) || raw.version !== 1 || !('data' in raw)) throw new Error('Not a supported private-tools backup.');
      const restored = validateLife(raw.data);
      await verifyBackupPhotos(restored);
      this.state = await writeLife(restored, this.state.revision, true);
      this.canSave = true; this.ratingsReadable = true; this.notice = ''; this.message = 'Private tools backup restored in this browser. Existing Saved outfits and theme were not replaced.';
      this.page = 0; this.resetForms.add(name); this.changed(); return;
    }
    throw new Error('Unknown wardrobe form.');
  }
}
