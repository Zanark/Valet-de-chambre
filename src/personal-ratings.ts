import { outfitCombinations, outfitKey, outfitLabel, outfitUsesReference, type Outfit } from './wardrobe';

type RatingState = { value?: number; ready: boolean; temporary: boolean };
type RatingStore = {
  ratingFor: (look: Outfit) => RatingState;
  rate: (look: Outfit, value?: number) => Promise<{ saved: boolean; message: string }>;
};

export function personalRatingBadge(look: Outfit, state?: RatingState, interactive = true): string {
  const tag = interactive ? 'button' : 'span', ready = state?.ready ?? false;
  const value = state?.value, temporary = value !== undefined && state?.temporary;
  const label = !ready ? 'Loading' : value === undefined ? (interactive ? 'Rate outfit' : 'Not rated') : `${value}/5`;
  return `<${tag} class="personal-rating" data-rating="${ready && value !== undefined ? value : 'unrated'}" data-personal-rating="${outfitKey(look)}"${interactive
    ? ` type="button" aria-haspopup="dialog" aria-label="Your rating: ${value === undefined ? 'not rated' : `${value} out of 5`}. ${temporary ? 'Not saved. ' : ''}Rate this outfit"${ready ? '' : ' disabled'}` : ''}><span>Your rating</span><strong>${label}</strong>${temporary ? '<em>Not saved</em>' : ''}</${tag}>`;
}

export function setupPersonalRatings(root: HTMLElement, store: () => RatingStore | undefined, notify: (message: string) => void): void {
  root.insertAdjacentHTML('beforeend', `<dialog id="personal-rating-dialog" aria-labelledby="personal-rating-title" aria-describedby="personal-rating-look personal-rating-scope">
    <form method="dialog" class="rating-close"><button class="secondary-button">Close rating</button></form>
    <p class="eyebrow">YOUR PERSONAL EDIT</p><h2 id="personal-rating-title">Your rating</h2>
    <p id="personal-rating-look"></p><p id="personal-rating-scope"></p>
    <form id="personal-rating-form"><fieldset class="rating-choices"><legend>How much do you like this outfit?</legend>
    ${['Strong dislike', 'Not for me', 'Okay', 'Like it', 'Love it'].map((label, index) => `<label><input type="radio" name="rating" value="${index + 1}" required><strong>${index + 1}</strong><span>${label}</span></label>`).join('')}
    </fieldset><div class="rating-actions"><button class="primary-button" type="submit">Save my rating</button><button class="secondary-button" type="button" id="remove-personal-rating">Remove my rating</button></div></form>
    <p id="personal-rating-status" role="status" hidden></p>
    <p class="rating-privacy">Private to this browser, not synced. Included in Your tools / Backup &amp; restore. Clearing browser data can remove ratings.</p>
    </dialog>`);
  const dialog = root.querySelector<HTMLDialogElement>('#personal-rating-dialog')!;
  const form = root.querySelector<HTMLFormElement>('#personal-rating-form')!;
  const choices = form.querySelector<HTMLFieldSetElement>('fieldset')!;
  const save = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const remove = form.querySelector<HTMLButtonElement>('#remove-personal-rating')!;
  const close = dialog.querySelector<HTMLButtonElement>('.rating-close button')!;
  const status = dialog.querySelector<HTMLElement>('#personal-rating-status')!;
  const looks = new Map(outfitCombinations().map(look => [outfitKey(look), look]));
  let selected: Outfit | undefined, origin: HTMLButtonElement | undefined, host: Element | null;
  let busy = false;
  const controls = (): void => {
    choices.disabled = busy; close.disabled = busy;
    save.disabled = busy || !form.querySelector('input:checked');
    remove.disabled = busy || !selected || store()?.ratingFor(selected).value === undefined;
    form.setAttribute('aria-busy', String(busy));
  };
  const reflect = (): void => {
    const value = selected ? store()?.ratingFor(selected).value : undefined;
    form.querySelectorAll<HTMLInputElement>('input').forEach(input => { input.checked = Number(input.value) === value; });
    controls();
  };
  const report = (message: string, error = false): void => {
    status.setAttribute('role', error ? 'alert' : 'status');
    status.textContent = message; status.hidden = false;
  };
  const commit = async (value?: number): Promise<void> => {
    const current = store();
    if (busy || !selected) return;
    busy = true; controls(); status.hidden = true;
    try {
      if (!current) throw new Error('Personal ratings are still loading. Try again in a moment.');
      const result = await current.rate(selected, value);
      reflect();
      if (result.saved) { dialog.close(); notify(result.message); }
      else report(result.message, true);
    } catch (error) {
      console.warn('Personal outfit rating failed.', error);
      report(error instanceof Error ? error.message : 'Your rating could not be saved.', true);
    } finally { busy = false; controls(); }
  };
  root.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-personal-rating]');
    if (!button) return;
    const look = looks.get(button.dataset.personalRating!);
    if (!look) { console.warn('Unsupported personal rating identity.'); notify('This outfit could not be opened for rating.'); return; }
    selected = look; origin = button;
    host = button.closest('#look-rating, #recommendation, #random-result, #saved-grid, #tools-view');
    dialog.dataset.outfit = outfitKey(look);
    dialog.querySelector('#personal-rating-look')!.textContent = outfitLabel(look);
    dialog.querySelector('#personal-rating-scope')!.textContent = "Personal preference: 1-2 stars excludes this owned look from Today's Pick and automatic suggestions; unrated and 3-5-star looks stay eligible. Likes guide personal ordering; shared-piece suggestions remain tentative. AI scores, authored ranks and saved looks are unchanged."
      + (outfitUsesReference(look) ? ' This historical illustration remains a reference, independent of the separately confirmed owned charcoal half sleeve.' : '');
    status.hidden = true; reflect();
    if (store()?.ratingFor(look).temporary) report('Private storage is unavailable or has unsaved changes. Ratings are for this visit only until a save succeeds. Keep a private tools backup.', true);
    dialog.showModal();
    (form.querySelector<HTMLInputElement>('input:checked') ?? form.querySelector<HTMLInputElement>('input'))!.focus({ preventScroll: true });
  });
  form.addEventListener('change', controls);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = form.querySelector<HTMLInputElement>('input:checked')?.value;
    if (value === undefined) { report('Choose a personal rating from 1 to 5.', true); return; }
    void commit(Number(value));
  });
  remove.addEventListener('click', () => { void commit(); });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    const replacement = host?.querySelectorAll<HTMLButtonElement>(`button[data-personal-rating="${CSS.escape(dialog.dataset.outfit!)}"]`);
    const target = origin?.isConnected ? origin : [...replacement ?? []].find(button => button.checkVisibility());
    const destination = target ?? host?.querySelector<HTMLElement>('.tool-content')
      ?? host?.closest<HTMLElement>('#stylist-pages') ?? host;
    if (destination instanceof HTMLElement) {
      if (!target && !destination.hasAttribute('tabindex')) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  });
}
