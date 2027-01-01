import { accessoryWornPreview, bodyAccessoryFor } from './body-accessories';
import './accessory-preview.css';

export function setupAccessoryPreview(root: HTMLElement, photograph: (name: string, alt: string) => string): void {
  root.insertAdjacentHTML('beforeend', `<dialog id="accessory-preview" aria-labelledby="accessory-preview-title" aria-describedby="accessory-preview-note">
    <header class="accessory-preview-header">
      <div><p class="eyebrow" id="accessory-preview-placement"></p><h2 id="accessory-preview-title"></h2></div>
      <form method="dialog"><button class="secondary-button" type="submit" autofocus>Close</button></form>
    </header>
    <div class="accessory-preview-art"></div>
    <p id="accessory-preview-note">Illustrative worn reference. Not a try-on or evidence of fit.</p>
  </dialog>`);
  const dialog = root.querySelector<HTMLDialogElement>('#accessory-preview')!;
  const gallery = root.querySelector<HTMLElement>('#garments')!;
  const title = dialog.querySelector('#accessory-preview-title')!;
  const placement = dialog.querySelector('#accessory-preview-placement')!;
  const art = dialog.querySelector<HTMLElement>('.accessory-preview-art')!;
  let openedId: string | undefined;

  gallery.addEventListener('click', event => {
    const trigger = (event.target as Element).closest<HTMLButtonElement>('[data-accessory-preview]');
    const item = bodyAccessoryFor(trigger?.dataset.accessoryPreview ?? '');
    if (!item || dialog.open) return;
    openedId = item.id;
    const preview = accessoryWornPreview(item);
    title.textContent = item.name;
    placement.textContent = preview.label;
    art.innerHTML = photograph(preview.name, preview.alt);
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    art.replaceChildren();
    const trigger = gallery.querySelector<HTMLButtonElement>(`[data-accessory-preview="${openedId}"]`);
    (trigger ?? root.querySelector<HTMLButtonElement>('[data-category="accessories"]'))?.focus({ preventScroll: true });
    openedId = undefined;
  });
}
