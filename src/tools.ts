import { getGarment, outfitLabel, wardrobe, type Outfit, type Recommendation } from './wardrobe';
import { scoreBadge } from './fashion-score';
import { personalRatingBadge } from './personal-ratings';
import { initialLife, outfitKey, pickForToday, rateCombination, rateOutfit, recordTodayPick, today, todayPickCandidates, validateLife, type LifeState } from './life';
import { combinationRating, effectiveRatings, garmentCombinationKey, outfitCatalogue } from './outfit-catalogue';
import { outfitQuickLook, outfitTemplateNote, renderOutfitTemplates } from './outfit-template';
import { downloadJson, preparePhoto, readLife, verifyBackupPhotos, writeLife } from './private-store';
import { captureFormDrafts } from './preferences-export';
import { colourContexts, colourGuideView, type ColourContext } from './colour-guide';
import { boardForOutfit, outfitBoard } from './outfit-boards';
import { automaticCapsule, compositionIdentity, suggestedRotation, wardrobeInsights, type WardrobeInsight } from './wardrobe-insights';
import './tools.css';
import { mergeSpending, spendingEntry, spendingFromExport, tagSpending } from './spending';
import { spendingView } from './spending-ui';
import { openOwnerProfile, ownerProfileRevision } from './owner-profile';
import type { SavedLook } from './storage';
import checkedOvershirts from './checked-overshirts.json' with { type: 'json' };
import navigation from './navigation.json' with { type: 'json' };

const escape = (v: string): string => v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const tabs = Object.fromEntries(Object.entries(navigation.tools).map(([id, value]) => [id, value.label])) as Record<keyof typeof navigation.tools, string>;
const checkedFacts: Record<string, { fit: string; feel: string }> = checkedOvershirts;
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
  private combinationFilter = 'unrated';
  private combinationGarment = '';
  private combinationHems = new Map<string, string>();
  private spendingGarment = wardrobe[0].id;
  private spendingCategory = '';
  private spendingFilter = 'all';
  private spendingReturnFocus = 'spending-overview';
  private spendingFocusTags = false;
  private maintenancePanels?: { photos: HTMLDetailsElement; backup: HTMLDetailsElement };

  constructor(private root: HTMLElement, private current: () => Outfit,
    private choose: (look: Outfit) => void, private changed: () => void,
    private pairings: { element: HTMLElement; refresh: () => void },
    private saveOwnerOutfits: (saved: SavedLook[]) => void) {
    root.classList.add('automatic-tools');
    root.addEventListener('click', event => {
      const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!target || this.busy) return;
      if (target.hasAttribute('data-spending-overview')) {
        this.spendingReturnFocus = target.id;
        this.root.querySelector<HTMLDialogElement>('#spending-dialog')?.showModal();
        return;
      }
      if (target.id === 'spending-close' || target.id === 'spending-open-tags') {
        this.spendingFocusTags = target.id === 'spending-open-tags';
        this.root.querySelector<HTMLDialogElement>('#spending-dialog')?.close();
        return;
      }
      if (target.hasAttribute('data-open-backup')) {
        this.tab = 'backup'; this.page = 0; this.render();
        const heading = this.root.querySelector<HTMLElement>(target.dataset.openBackup === 'spending' ? '#spending-import-file' : '#backup-heading');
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
    root.addEventListener('close', event => {
      if ((event.target as HTMLElement).id === 'spending-dialog') {
        this.root.querySelector<HTMLElement>(`#${this.spendingFocusTags ? 'spending-amount' : this.spendingReturnFocus}`)?.focus({ preventScroll: !this.spendingFocusTags });
        this.spendingFocusTags = false;
      }
    }, true);
    root.addEventListener('submit', event => {
      const form = event.target as HTMLFormElement;
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form, (event as SubmitEvent).submitter ?? undefined);
      if (form.id === 'unlock-owner-profile') {
        data.set('key', form.querySelector<HTMLInputElement>('#owner-profile-key')!.value);
        form.reset();
      }
      void this.run(() => this.submit(form.id, data));
    });
    root.addEventListener('change', event => {
      const input = event.target as HTMLSelectElement;
      if (input.id === 'tool-picker' && input.value in tabs) {
        this.tab = input.value as Tab; this.page = 0; this.render();
      } else if (input.id === 'colour-context' && input.value in colourContexts) {
        this.colourContext = input.value as ColourContext; this.render();
      } else if (input.id === 'combination-filter' || input.id === 'combination-garment') {
        if (input.id === 'combination-filter') this.combinationFilter = input.value;
        else this.combinationGarment = input.value;
        this.page = 0; this.resetScroll = true; this.render();
      } else if (input.dataset.combinationHem) {
        this.combinationHems.set(input.dataset.combinationHem, input.value); this.render();
      } else if (input.id === 'spending-category' || input.id === 'spending-filter') {
        if (input.id === 'spending-category') this.spendingCategory = input.value;
        else this.spendingFilter = input.value;
        this.render();
      }
    });
    this.render(); void this.load();
  }
  photoFor(id: string): string | undefined { return this.state.photos[`garment:${id}`]; }
  beginTutorial(): () => void {
    if (!this.ready || this.busy) throw new Error('Wait for your private tools to finish opening or saving, then start the guide again.');
    const children = [...this.root.childNodes], tab = this.tab, page = this.page, resetScroll = this.resetScroll;
    const retained = [this.pairings.element, ...Object.values(this.maintenancePanels ?? {})].map(element => ({
      element, parent: element.parentNode, next: element.nextSibling, hidden: element.hidden,
      open: element instanceof HTMLDetailsElement ? element.open : undefined,
    }));
    return () => {
      this.tab = tab; this.page = page; this.resetScroll = resetScroll;
      for (const saved of retained) {
        saved.parent?.insertBefore(saved.element, saved.next?.parentNode === saved.parent ? saved.next : null);
        saved.element.hidden = saved.hidden;
        if (saved.element instanceof HTMLDetailsElement) saved.element.open = saved.open ?? false;
      }
      this.root.replaceChildren(...children);
    };
  }
  showTutorialTool(id: string): void {
    if (!Object.hasOwn(tabs, id)) throw new Error('This tutorial tool is no longer available.');
    this.tab = id as Tab; this.page = 0; this.render();
  }
  exportSnapshot() {
    if (!this.ready || this.busy) throw new Error('Private wardrobe is loading or busy. Finish saving, then try again.');
    return structuredClone({
      data: this.state, storageWarning: this.notice,
      session: { notice: this.notice, error: this.error, message: this.message, activeTool: this.tab,
        inputPolicy: 'owned-garments-and-outfit-ratings', automatic: true, formDrafts: {
          ...captureFormDrafts(this.root),
          ...(this.maintenancePanels ? {
            ...captureFormDrafts(this.maintenancePanels.photos),
            ...captureFormDrafts(this.maintenancePanels.backup),
          } : {}),
        } },
    });
  }
  ratingFor(look: Outfit): { value?: number; ready: boolean; temporary: boolean } {
    return { value: this.state.combinationRatings[garmentCombinationKey(look)] ?? this.state.ratings[outfitKey(look)], ready: this.ready, temporary: !this.canSave || !!this.notice };
  }
  ratingForCombination(key: string): { value?: number; ready: boolean; temporary: boolean } {
    const group = outfitCatalogue().find(group => group.key === key);
    if (!group) throw new Error('Choose an owned garment combination.');
    return { value: combinationRating(group, this.state.ratings, this.state.combinationRatings),
      ready: this.ready && this.ratingsReadable, temporary: !this.canSave || !!this.notice };
  }
  openCombination(key: string): void {
    const index = outfitCatalogue().findIndex(group => group.key === key);
    if (index < 0) throw new Error('Choose an owned garment combination.');
    this.tab = 'combinations'; this.combinationFilter = 'all'; this.combinationGarment = '';
    this.page = Math.floor(index / 6); this.resetScroll = true; this.render();
    this.root.querySelector<HTMLElement>(`[data-combination="${CSS.escape(key)}"] [name=rating]`)?.focus();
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
      if (next.combinationRatings[garmentCombinationKey(look)] !== undefined) rateCombination(next, garmentCombinationKey(look), value);
      else rateOutfit(next, look, value);
      await this.commit(next, value === undefined ? 'Your rating removed' : `Your rating ${value}/5 kept`);
      result = { saved: this.canSave && !this.notice, message: this.notice || this.message };
    });
    if (!result) throw new Error(this.error || 'Your rating could not be saved.');
    return result;
  }
  refresh(): void { if (this.ready) this.render(); }
  openPairings(): void { this.tab = 'pairings'; this.render(); }
  rankRecommendations(looks: Recommendation[]): Recommendation[] {
    if (!this.ready) return looks;
    if (!this.ratingsReadable) return [];
    const order = new Map(wardrobeInsights(this.effectiveRatings()).filter(entry => !entry.excluded).map((entry, index) => [entry.key, index]));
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
    this.root.querySelectorAll('button').forEach(button => {
      if (!this.pairings.element.contains(button)) button.disabled = true;
    });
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
  private effectiveRatings(): Record<string, number> { return effectiveRatings(this.state.ratings, this.state.combinationRatings); }
  private combinations(): string {
    const catalogue = outfitCatalogue();
    const unread = !this.ratingsReadable;
    const rated = (key: string) => combinationRating(catalogue.find(group => group.key === key)!, this.state.ratings, this.state.combinationRatings);
    const remaining = unread ? undefined : catalogue.filter(group => rated(group.key) === undefined).length;
    const filtered = catalogue.filter(group => (!this.combinationGarment || group.variants[0].garmentIds.includes(this.combinationGarment))
      && (unread || this.combinationFilter === 'all' || rated(group.key) === undefined));
    const pages = Math.max(1, Math.ceil(filtered.length / 6));
    this.page = Math.min(this.page, pages - 1);
    return `${this.intro('Every combination. One outfit.', 'Browse your owned pieces, then rate the combination. Tucked and untucked are toggleable styling variants, never two outfits. Model artwork and personal ratings are independent; missing artwork does not mean unrated.')}
      <p id="combination-count" role="status">${catalogue.length} combinations / ${remaining === undefined ? 'rating status unavailable' : `${remaining} not yet rated`} / ${filtered.length} shown. Page ${this.page + 1} of ${pages}.</p>
      ${unread ? '<p class="tool-callout">Saved ratings could not be read safely. All combinations remain browsable; rating is paused. Reload or restore a private backup.</p>' : ''}
      <div class="combination-filters"><label>Show<select id="combination-filter"><option value="unrated"${this.combinationFilter === 'unrated' ? ' selected' : ''}>Not yet rated</option><option value="all"${this.combinationFilter === 'all' ? ' selected' : ''}>All combinations</option></select></label><label>Include a garment<select id="combination-garment"><option value="">All owned garments</option>${wardrobe.map(g => `<option value="${g.id}"${this.combinationGarment === g.id ? ' selected' : ''}>${escape(g.name)}</option>`).join('')}</select></label></div>
      <div class="tool-card-grid combination-grid">${filtered.slice(this.page * 6, this.page * 6 + 6).map(group => {
        const recipe = group.variants.find(variant => variant.key === this.combinationHems.get(group.key))
          ?? group.variants.find(variant => variant.images) ?? group.variants[0];
        const value = unread ? undefined : rated(group.key);
        const legacy = group.variants.flatMap(variant => variant.privateOutfitKeys).filter(key => this.state.ratings[key] !== undefined);
        return `<article class="tool-card combination-card" data-combination="${group.key}">
          <p class="eyebrow">${unread ? 'RATING UNAVAILABLE' : value === undefined ? 'NOT YET RATED' : `YOUR RATING / ${value} OF 5`}</p>
          ${outfitQuickLook(recipe)}${outfitTemplateNote(recipe)}
          ${outfitBoard(recipe, id => this.photoFor(id))}
          <h4>${recipe.garments.map(g => escape(g.name)).join(' + ')}</h4>
          ${group.variants.length > 1 ? `<label>Styling variant<select id="combination-hem-${group.key}" data-combination-hem="${group.key}" aria-label="Styling variant for ${escape(group.key)}">${group.variants.map(variant => `<option value="${variant.key}"${variant.key === recipe.key ? ' selected' : ''}>${variant.hem}</option>`).join('')}</select></label>` : ''}
          ${recipe.images ? '' : '<div class="combination-placeholder"><strong>Outfit image not created</strong><span>The colour template and your exact garment references are shown above. No AI image generated; no worn-fit preview claimed.</span></div>'}
          ${legacy.length ? `<p class="combination-legacy">${legacy.length} existing variant rating${legacy.length === 1 ? '' : 's'} preserved${new Set(legacy.map(key => this.state.ratings[key])).size > 1 ? ' with different values' : ''}. ${this.state.combinationRatings[group.key] === undefined ? 'Lowest existing rating is shown; any existing rating counts as reviewed.' : 'Your combination rating takes priority.'}</p>` : ''}
          <form id="combination-rating-${group.key}" class="combination-rating-form"><input type="hidden" name="combination" value="${group.key}"><label>Your combination rating<select name="rating" aria-label="Rating for ${escape(group.key)}" required${unread ? ' disabled' : ''}><option value="">Choose 1-5</option>${[1, 2, 3, 4, 5].map(n => `<option value="${n}"${value === n ? ' selected' : ''}>${n} / 5</option>`).join('')}</select></label><button class="primary-button"${unread ? ' disabled' : ''}>Save rating</button></form>
          ${this.state.combinationRatings[group.key] !== undefined ? action('remove-combination-rating', 'Remove combination rating', group.key) : ''}
          </article>`;
      }).join('') || '<p class="tool-callout">No unrated combinations match. Choose All combinations or another garment.</p>'}</div>
      ${pages > 1 ? `<nav class="tool-pages" aria-label="Combination pages">${this.page ? action('previous-page', 'Previous combinations') : ''}<span>Page ${this.page + 1} of ${pages}</span>${this.page + 1 < pages ? action('next-page', 'More combinations') : ''}</nav>` : ''}
      <p>Combination ratings apply to both hems. Old variant ratings and Saved outfits are not rewritten. Removing a combination rating reveals any retained variant ratings. Board-only layers can be rated here but are not silently added to model-based recommendations.</p>`;
  }
  private look(look: Outfit): string {
    const recipe = boardForOutfit(look);
    return `${recipe ? `${outfitQuickLook(recipe)}${outfitTemplateNote(recipe)}${outfitBoard(recipe, id => this.photoFor(id))}` : '<p class="tool-callout">This historical reference has no owned-garment board. Choose an owned look from For you.</p>'}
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
    if (this.tab === 'pairings' || this.tab === 'photos' || this.tab === 'backup') return '';
    if (this.tab === 'inventory') return `${this.intro('Your garment inventory.', 'Construction, fabric and size notes for the clothes you own. Collection stays focused on garment images and names; these descriptions are not measured fit or calibrated colour.')}
      <section class="tool-card-grid" aria-label="Owned garment inventory">${wardrobe.map(item => {
        const checked = checkedFacts[item.id];
        const notes = checked ? `${checked.fit} fit / 100% cotton, owner-reported. ${checked.feel}. Single-pocket description; listing photos differ.`
          : item.category === 'outerwear' && item.texture === 'denim'
            ? 'Oversized fit and 60% polyester / 40% cotton per listing; actual feel unknown. One chest pocket and an opposite lower patch pocket with a small stitched slit.'
            : item.id === 'black-corduroy-shacket'
              ? 'Deep-black oversized corduroy, owner-confirmed. Colour-variant reference; collar, pockets and other construction unconfirmed.' : '';
        return `<article class="tool-card" data-inventory-garment="${item.id}"><h4>${escape(item.name)}</h4><p>${escape(item.detail)}</p><p>Size ${escape(item.size ?? 'unknown')}</p>${notes ? `<p>${escape(notes)}</p>` : ''}</article>`;
      }).join('')}</section>`;
    if (this.tab === 'spending') return spendingView(this.state.garmentSpending, this.spendingGarment,
      this.spendingCategory, this.spendingFilter, id => this.photoFor(id), this.ratingsReadable,
      this.notice || (!this.canSave ? 'Private spending is not saved or is unavailable.' : ''));
    if (this.tab === 'colour') return colourGuideView(this.colourContext);
    if (this.tab === 'combinations') return this.combinations();
    if (this.tab === 'board') return `${this.intro('Your current outfit, clearly.', 'A photographic arrangement of the selected owned pieces, including every layer. This is not an on-body try-on. Browse or rate looks; no board names or logging required.')}<section class="automatic-board">${this.look(this.current())}</section>`;
    if (!this.ratingsReadable) return `${this.intro('Your saved ratings need attention.', 'Personalised suggestions are paused because your ratings could not be read safely. Reload or use Backup & restore; existing records have not been replaced.')}`;
    const entries = wardrobeInsights(this.effectiveRatings()), eligible = entries.filter(entry => !entry.excluded);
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
    const recipes = outfitCatalogue();
    return `${this.intro('Use what you already own.', 'A wardrobe overview, not a shopping questionnaire. Coverage is calculated from owned pieces; rating gaps are opportunities to learn your taste, not evidence that you need to buy anything.')}
      <div class="automatic-stats"><p><strong>${wardrobe.length}</strong> owned garments</p><p><strong>${recipes.length}</strong> garment combinations</p><p><strong>${recipes.filter(group => combinationRating(group, this.state.ratings, this.state.combinationRatings) !== undefined).length}</strong> combinations rated</p><p><strong>${recipes.filter(group => combinationRating(group, this.state.ratings, this.state.combinationRatings) === undefined).length}</strong> combinations not yet rated</p></div>
      <p>Unrated outfits lists every combination, including board-only layers. Tucked and untucked count once. Personal ratings do not create model artwork, authored assessments or saved outfit identities.</p>
      <h4>A few new combinations to discover</h4><section class="tool-results" aria-label="Unrated discoveries">${this.cards(eligible.filter(entry => entry.rating === undefined))}</section>`;
  }
  private maintenance(): string {
    return `<details class="tool-details"><summary>Garment photographs (optional)</summary><p>These replace pictures of existing owned garments only. New inventory is added through the wardrobe-update workflow. Your photos are resized locally and never uploaded.</p>
      <form id="garment-photo-form" class="tool-form"><label>Garment<select name="garment">${wardrobe.map(g => `<option value="${g.id}">${escape(g.name)}</option>`).join('')}</select></label><label>Garment photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label><button class="primary-button">Keep garment photo locally</button></form>
      <div class="tool-actions" data-photo-actions></div></details>
      <details class="tool-details" data-maintenance="backup"><summary id="backup-heading">Private backup, restore and storage limits</summary><p>Optional recovery, not a daily chore. Ratings, garment spending, shopping links and photos are stored privately in this browser and local changes do not sync automatically. Backups preserve ratings and legacy records. Older backups without spending restore with no spending tags; blank costs remain unknown, not zero.</p>
      <p>Up to 40 photos; JPEG/PNG/WebP input, 12 MB and 32 MP each, resized locally to 1,200 pixels and recompressed without original metadata. Browser quota still applies. Backups include personal images: keep them private. Existing Saved outfits have their separate export.</p>
      <div class="tool-actions">${action('backup', 'Download private tools backup')}</div>
      ${ownerProfileRevision ? `<div class="owner-profile">
        <p><strong>Published owner profile (revision ${ownerProfileRevision})</strong></p>
        <p>Use your recovery key to load the published snapshot on this device. Applying only prices and links preserves newer ratings and saved outfits. Apply the full profile to replace all four collections; other private records and display settings stay unchanged.</p>
        <form id="unlock-owner-profile" class="tool-form" aria-label="Unlock published owner profile">
          <label>Recovery key<input id="owner-profile-key" type="password" autocomplete="off" maxlength="64" required></label>
          <label class="tool-check"><input name="replace" type="checkbox" required> I want to apply the selected data from the published snapshot to this browser.</label>
          <div class="tool-actions"><button id="owner-profile-unlock" name="scope" value="spending" class="secondary-button">Apply prices and links</button>
          <button id="owner-profile-unlock-all" name="scope" value="full" class="secondary-button">Apply full owner profile</button></div>
        </form></div>` : ''}
      <form id="spending-import-form" class="tool-form" aria-label="Import garment prices and shopping links" aria-describedby="spending-import-note">
        <p id="spending-import-note">Move prices and shopping links from a Valet private tools backup or preferences export. A price or link in the file updates that field for the same garment. Anything missing from the file stays as it is. No other data is imported and nothing is uploaded.</p>
        <label>Valet export file<input id="spending-import-file" name="spendingFile" type="file" accept="application/json,.json" required></label>
        <button id="spending-import-submit" class="secondary-button">Import prices and shopping links</button></form>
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
    const drafts = [...this.root.querySelectorAll<HTMLFormElement>('form')].filter(form => !this.resetForms.has(form.id)
      && form.id !== 'unlock-owner-profile').map(form => ({
      id: form.id, fields: [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]')].map(input => ({
        name: input.name, value: input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked
          : input instanceof HTMLInputElement && input.type === 'file' ? [...(input.files ?? [])] : input.value,
      })),
    }));
    this.root.setAttribute('aria-busy', String(this.busy || !this.ready));
    this.root.innerHTML = `<header class="tools-heading"><p class="eyebrow">YOUR WARDROBE / ON AUTOPILOT</p><h2>Only clothes.<br><em>Only ratings.</em></h2><p>No diary, questionnaires or routine admin. The tools do the rest, without claiming to know what you wore.</p></header>
      <nav class="tool-tabs" aria-label="Wardrobe tools">${Object.entries(tabs).map(([id, label]) => `<button data-tool="${id}" aria-pressed="${id === this.tab}" ${!this.ready ? 'disabled' : ''}>${label}</button>`).join('')}</nav>
      <div class="tool-picker"><select id="tool-picker" aria-label="Wardrobe tool">${Object.entries(tabs).map(([id, label]) => `<option value="${id}" ${id === this.tab ? 'selected' : ''}>${label}</option>`).join('')}</select><button type="button" data-open-backup>Backup &amp; restore</button></div>
      <p class="notice" role="status" ${this.notice ? '' : 'hidden'}>${escape(this.notice)}</p><p class="tool-error" role="alert" ${this.error ? '' : 'hidden'}>${escape(this.error)}</p><p class="tool-message" role="status" ${this.message ? '' : 'hidden'}>${escape(this.message)}</p>
      <div class="tool-content" id="tool-${this.tab}" tabindex="0" role="region" aria-label="${tabs[this.tab]} workspace"><div class="tool-body">${this.ready ? this.view() : '<p role="status">Opening your private wardrobe tools...</p>'}</div></div>`;
    if (this.ready) {
      // Reuse optional forms so switching tools retains selected files and recovery drafts.
      if (!this.maintenancePanels) {
        const container = document.createElement('div');
        container.innerHTML = this.maintenance();
        const [photos, backup] = container.querySelectorAll<HTMLDetailsElement>(':scope > details');
        this.maintenancePanels = { photos, backup };
      }
      this.maintenancePanels.photos.querySelector('[data-photo-actions]')!.innerHTML =
        wardrobe.filter(g => this.photoFor(g.id)).map(g => action('remove-photo', `Remove local ${g.name} photo`, `garment:${g.id}`)).join('');
      for (const panel of Object.values(this.maintenancePanels)) {
        for (const form of panel.querySelectorAll<HTMLFormElement>('form')) {
          if (this.resetForms.has(form.id)) form.reset();
        }
        panel.querySelectorAll('button').forEach(button => { button.disabled = this.busy; });
      }
      if (this.tab === 'photos' || this.tab === 'backup') {
        const panel = this.maintenancePanels[this.tab];
        panel.open = true;
        this.root.querySelector('.tool-body')!.append(panel);
      }
    }
    // Keep the original controls and pager alive across tool changes.
    this.pairings.element.hidden = this.tab !== 'pairings' || !this.ready;
    this.root.querySelector('.tool-body')!.prepend(this.pairings.element);
    if (!this.pairings.element.hidden) this.pairings.refresh();
    renderOutfitTemplates(this.root);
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
    if (name === 'tag-spending') {
      if (!wardrobe.some(garment => garment.id === id)) throw new Error('Choose an owned garment.');
      this.spendingGarment = id; this.resetForms.add('spending-form'); this.resetScroll = true;
      this.render();
      this.root.querySelector<HTMLElement>('#spending-amount')?.focus({ preventScroll: true });
      return;
    }
    if (name === 'remove-combination-rating') {
      if (!this.ratingsReadable) throw new Error('Reload or restore your ratings before changing them.');
      const next = structuredClone(this.state); rateCombination(next, id);
      await this.commit(next, 'Combination rating removed; retained variant ratings remain');
      return;
    }
    if (name === 'next-page' || name === 'previous-page') {
      this.page = Math.max(0, this.page + (name === 'next-page' ? 1 : -1)); this.resetScroll = true; return;
    }
    if (name === 'open-look') {
      const entry = wardrobeInsights(this.effectiveRatings()).find(entry => entry.key === id && !entry.excluded);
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
    if (name === 'unlock-owner-profile') {
      if (!this.canSave || !this.ratingsReadable || this.notice) throw new Error('Reload or restore your private wardrobe before unlocking an owner profile.');
      if (data.get('replace') !== 'on') throw new Error('Confirm which local collections will be replaced.');
      const incoming = await openOwnerProfile(String(data.get('key') ?? ''));
      if (data.get('scope') !== 'full') {
        const { spending, updated } = mergeSpending(this.state.garmentSpending, incoming.garmentSpending);
        if (updated) {
          this.state = await this.writeProfileRecords({ ...this.state, garmentSpending: spending });
          this.changed();
        }
        this.message = 'Published prices and links are ready in Spending. Your saved outfits and ratings were not changed.';
        return;
      }
      const { saved, ...records } = incoming;
      const before = this.state;
      const after = await this.writeProfileRecords({ ...before, ...records });
      try { this.saveOwnerOutfits(saved); }
      catch {
        try { this.state = await writeLife(before, after.revision); }
        catch {
          this.canSave = false; this.ratingsReadable = false;
          this.changed();
          throw new Error('Saved outfits could not be stored, and rollback failed. Reload and check the private records before retrying.');
        }
        throw new Error('Saved outfits could not be stored. The existing private records were restored.');
      }
      this.state = after; this.changed();
      this.message = 'Owner profile saved in this browser. Prices, links, saved outfits and ratings are ready.';
      return;
    }
    if (name === 'spending-import-form') {
      if (!this.canSave || !this.ratingsReadable || this.notice) {
        throw new Error('Reload or restore your private wardrobe before importing prices. Download a private backup first if you have unsaved edits.');
      }
      const source = file(data, 'spendingFile');
      if (!source || source.size > 100 * 1024 * 1024) throw new Error('Choose a Valet JSON export no larger than 100 MB.');
      const text = await source.text();
      let raw: unknown;
      try { raw = JSON.parse(text); }
      catch { throw new Error('The selected file is not valid JSON. No spending was changed.'); }
      const imported = spendingFromExport(raw);
      const { spending, updated } = mergeSpending(this.state.garmentSpending, imported);
      if (updated) {
        try {
          this.state = await writeLife({ ...this.state, garmentSpending: spending }, this.state.revision);
        } catch (error) {
          if (error instanceof Error && error.message.includes('Another tab')) {
            this.canSave = false; this.ratingsReadable = false;
            throw new Error('Another tab changed your private wardrobe. Nothing was imported. Reload and try again.');
          }
          throw new Error('The prices and shopping links could not be saved in this browser. Nothing was imported.');
        }
        this.message = `Updated spending details for ${updated} ${updated === 1 ? 'garment' : 'garments'} in this browser. View them in Spending.`;
        this.changed();
      } else this.message = 'Every provided price and shopping link already matches this browser. Nothing was changed.';
      this.resetForms.add(name);
      return;
    }
    if (name === 'spending-form') {
      if (!this.ratingsReadable) throw new Error('Reload or restore your private wardrobe before changing spending tags.');
      const next = structuredClone(this.state);
      tagSpending(next.garmentSpending, field(data, 'garment'), spendingEntry(field(data, 'amount'), field(data, 'url')));
      await this.commit(next, 'Garment spending tag kept');
      this.resetForms.add(name);
      return;
    }
    if (name.startsWith('combination-rating-')) {
      if (!this.ratingsReadable) throw new Error('Reload or restore your ratings before changing them.');
      const key = field(data, 'combination'), next = structuredClone(this.state);
      rateCombination(next, key, Number(field(data, 'rating')));
      await this.commit(next, 'Combination rating kept');
      this.resetForms.add(name);
      return;
    }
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

  private async writeProfileRecords(next: LifeState): Promise<LifeState> {
    try { return await writeLife(next, this.state.revision); }
    catch (error) {
      if (error instanceof Error && error.message.includes('Another tab')) {
        this.canSave = false; this.ratingsReadable = false;
        this.changed();
      }
      throw new Error('This browser could not store the owner profile. Nothing was changed. Reload before retrying.');
    }
  }
}
