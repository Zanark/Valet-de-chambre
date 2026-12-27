import { editorialAsset } from './editorial-assets';
import { garmentImageName, garmentPhotoDescription } from './garment-art';
import { outfitImageCoverage } from './outfit-image-coverage';
import { getGarment, outfitGarmentIds, outfitHasSweatpants, outfitTuck, outfitUsesInventoryOnlyPiece, validOutfit, type Outfit } from './wardrobe';
import { catalogueImageCoverage, garmentOnlyPreview, outfitCatalogue, outfitComposition, suppliedWornPreview } from './outfit-catalogue';
import { outfitQuickLook, renderOutfitTemplates } from './outfit-template';
import { businessCasualBracesRole } from './business-casual-braces-data';
import { scoreDetailsButton } from './fashion-score';

export type OutfitBoardRecipe = ReturnType<typeof outfitImageCoverage>['combinations'][number];

const recipes = catalogueImageCoverage.combinations;
const recipesByKey = new Map(recipes.map(recipe => [recipe.key, recipe]));
let historicalRecipesByKey: Map<string, OutfitBoardRecipe> | undefined;
export function outfitBoardRecipes(): OutfitBoardRecipe[] { return recipes; }

export function boardForOutfit(outfit: Outfit): OutfitBoardRecipe | undefined {
  if (outfitUsesInventoryOnlyPiece(outfit) || outfitHasSweatpants(outfit) && !validOutfit(outfit)) return undefined;
  const ids = outfitGarmentIds(outfit);
  const key = `${ids.join('--')}--${outfitTuck(outfit) ?? 'layered'}`;
  const recipe = recipesByKey.get(key) ?? (historicalRecipesByKey ??=
    new Map(outfitImageCoverage(true).combinations.map(item => [item.key, item]))).get(key);
  return suppliedWornPreview(recipe) && !validOutfit(outfit) ? undefined : recipe;
}

export function boardStyling(recipe: OutfitBoardRecipe): string {
  if (recipe.accessoryId) return 'Untucked / dupatta draped over the kurta';
  if (!recipe.hem && recipe.outerId) return 'Inner tucked / outer open, untucked';
  return recipe.garmentIds.length === 3 && (!recipe.hem || recipe.mode === 'layered' && !recipe.cosplayId)
    ? 'Inner tucked / outer untucked' : recipe.hem === 'tucked' ? 'Tucked styling' : 'Untucked styling';
}

export function outfitBoard(recipe: OutfitBoardRecipe, photoFor: (id: string) => string | undefined, compact = false): string {
  return `<span class="outfit-board${compact ? ' outfit-board-compact' : ''}" data-board-recipe="${recipe.key}" data-piece-count="${recipe.garmentIds.length}">
    ${recipe.garmentIds.map((id, index) => {
      const local = photoFor(id);
      const garment = getGarment(id);
      const role = businessCasualBracesRole(id)
        ?? (garment.category === 'accessory' ? 'Accessory'
          : index === recipe.garmentIds.length - 1 ? 'Trousers'
          : recipe.mode === 'layered' ? index === 0 ? 'Inner' : 'Outer' : 'Top');
      return `<span class="board-piece" data-board-piece="${id}"><span class="board-piece-photo image-frame"><img src="${local ?? editorialAsset(garmentImageName(id))}" alt="${local ? 'Your local garment photograph' : garmentPhotoDescription(id)}: ${garment.name}" loading="lazy" decoding="async" width="600" height="800"><span class="image-failure" hidden>Image unavailable: ${garment.name}. No substitute used.</span></span><span class="board-piece-role">${role}</span>${compact ? '' : `<strong>${garment.name}</strong>`}</span>`;
    }).join('')}
    ${compact ? '' : `<span class="board-hem">${boardStyling(recipe)}</span>`}
  </span>`;
}

export class OutfitBoards {
  private readonly recipes = outfitBoardRecipes();
  private readonly pageSize = 12;
  private selected = this.recipes[0];
  private page = 0;
  private returnFocus?: HTMLElement;
  constructor(private readonly root: HTMLElement, private readonly photoFor: (id: string) => string | undefined,
    private readonly use: (recipe: OutfitBoardRecipe, editorial: boolean) => void) {
    const garments = catalogueImageCoverage.inventory;
    root.innerHTML = `<header class="boards-heading"><p class="eyebrow">EVERY COMBINATION. NO NEW GENERATIONS.</p><h2 id="boards-title">Your complete <em>outfit boards.</em></h2>
      <p>${outfitCatalogue().length} combinations / ${this.recipes.length} styling variants / ${garments.garments} reusable garment images. Existing model editorials remain separate.</p>
      <p class="boards-limit">One garment board per combination. Open a card to see its existing model editorial, supplied styling photo, or reused style photograph recoloured inside garment masks. Each style has its own base; standalone hems use separate photographs. Colours, fabric and fit remain approximations. New AI images require a saved personal rating of 3/5 or higher; nothing generates automatically.</p></header>
      <div class="boards-filters"><label>Include a piece<select id="board-garment"><option value="">All owned pieces</option>${[...new Set(this.recipes.flatMap(recipe => recipe.garmentIds))].map(id => `<option value="${id}">${getGarment(id).name}</option>`).join('')}</select></label>
      <label>Composition<select id="board-mode"><option value="">All compositions</option><option value="long">Full sleeves</option><option value="short">Half sleeves</option><option value="hoodie">Hoodies</option><option value="sweatshirt">Sweatshirts</option><option value="mandarin">Mandarin Collar Full Sleeve Shirts</option><option value="colored-shirts">Business Casual</option><option value="polo">Oversized Polo Shirts</option><option value="traditional">Indian Traditional Wear</option><option value="skater">Skater fashion</option><option value="layered">Layered</option><option value="cosplay">Cosplay</option></select></label>
      <label>Hem<select id="board-hem"><option value="">All styling</option><option value="tucked">Tucked</option><option value="untucked">Untucked</option><option value="layered">Layered convention</option></select></label>
      <label>Model editorial<select id="board-editorial"><option value="">All boards</option><option value="available">With a model editorial</option><option value="missing">Without a model editorial</option></select></label></div>
      <p id="boards-count" role="status"></p><div id="board-grid" role="region" aria-label="Complete outfit board gallery" tabindex="0"></div>
      <nav class="boards-pages" aria-label="Outfit board pages"><button id="boards-previous" class="secondary-button">Previous</button><label>Page<select id="boards-page"></select></label><button id="boards-next" class="secondary-button">Next</button></nav>
      <dialog id="board-dialog" aria-labelledby="board-title" tabindex="0"><button id="board-close" class="secondary-button" autofocus>Close board</button><p class="eyebrow" id="board-preview-label">OUTFIT PREVIEW + GARMENT REFERENCES / NOT A TRY-ON</p><h2 id="board-title"></h2><div id="board-score"></div><label id="board-variant-label">Styling variant<select id="board-variant"></select></label><div id="board-detail"></div><div class="board-actions"><button id="board-use" class="primary-button">Use these pieces</button><button id="board-model" class="secondary-button">View model editorial</button><button id="board-review" class="secondary-button">Rate this combination</button><button id="board-export" class="secondary-button">Export combination request &darr;</button></div><p id="board-export-status" role="status" hidden></p></dialog>`;
    root.addEventListener('change', event => {
      const select = event.target;
      if (!(select instanceof HTMLSelectElement)) return;
      if (select.id === 'board-variant') {
        this.selected = this.recipes.find(recipe => recipe.key === select.value)!;
        this.renderDetail(); return;
      }
      this.page = select.id === 'boards-page' ? Number(select.value) : 0;
      this.refresh();
    });
    root.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>('button');
      if (!button) return;
      if (button.dataset.openBoard) {
        this.selected = this.recipes.find(recipe => recipe.key === button.dataset.openBoard)!;
        this.returnFocus = button;
        this.renderDetail();
        root.querySelector<HTMLDialogElement>('#board-dialog')!.showModal();
        renderOutfitTemplates(root);
      }
      if (button.id === 'board-close') root.querySelector<HTMLDialogElement>('#board-dialog')!.close();
      if (button.id === 'boards-previous' || button.id === 'boards-next') {
        this.page += button.id === 'boards-next' ? 1 : -1;
        this.refresh();
        root.querySelector<HTMLElement>('#board-grid')!.focus();
      }
      if (button.id === 'board-use' || button.id === 'board-model') {
        root.querySelector<HTMLDialogElement>('#board-dialog')!.close();
        this.use(this.selected, button.id === 'board-model');
      }
    });
    root.querySelector<HTMLDialogElement>('#board-dialog')!.addEventListener('close', () => {
      if (this.returnFocus?.isConnected) this.returnFocus.focus({ preventScroll: true });
    });
    this.refresh();
  }

  refresh(): void {
    const value = (id: string) => this.root.querySelector<HTMLSelectElement>(`#${id}`)!.value;
    const garment = value('board-garment'), mode = value('board-mode');
    const hem = value('board-hem'), editorial = value('board-editorial');
    const variants = this.recipes.filter(recipe => (!garment || recipe.garmentIds.includes(garment))
      && (!mode || outfitComposition(recipe) === mode)
      && (!hem || (recipe.hem ?? 'layered') === hem)
      && (!editorial || recipe.imageStatus === editorial));
    const grouped = new Map<string, OutfitBoardRecipe>();
    for (const recipe of variants) {
      const key = recipe.garmentIds.join('--');
      if (!grouped.has(key) || (!grouped.get(key)!.images && recipe.images)) grouped.set(key, recipe);
    }
    const filtered = [...grouped.values()];
    const pages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.page = Math.max(0, Math.min(this.page, pages - 1));
    this.root.querySelector('#boards-count')!.textContent = `${filtered.length} of ${outfitCatalogue().length} combinations. ${filtered.filter(recipe => recipe.images).length} have a model editorial in the selected variants. Page ${this.page + 1} of ${pages}.`;
    this.root.querySelector('#board-grid')!.innerHTML = filtered.length ? filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize).map(recipe =>
      `<button class="board-card" data-open-board="${recipe.key}" aria-haspopup="dialog">${outfitBoard(recipe, this.photoFor, true)}<strong>${recipe.name ? `${recipe.name} / ` : ''}${recipe.garments.map(garment => garment.name).join(' + ')}</strong></button>`).join('')
      : '<p class="empty-state">No boards match these filters. Choose another piece or composition.</p>';
    this.root.querySelector('#board-grid')!.scrollTop = 0;
    renderOutfitTemplates(this.root);
    const page = this.root.querySelector<HTMLSelectElement>('#boards-page')!;
    page.innerHTML = Array.from({ length: pages }, (_, index) => `<option value="${index}">${index + 1} / ${pages}</option>`).join('');
    page.value = String(this.page);
    this.root.querySelector<HTMLButtonElement>('#boards-previous')!.disabled = this.page === 0;
    this.root.querySelector<HTMLButtonElement>('#boards-next')!.disabled = this.page === pages - 1;
    if (this.root.querySelector<HTMLDialogElement>('#board-dialog')!.open) this.renderDetail();
  }

  private renderDetail(): void {
    const variants = this.recipes.filter(recipe => recipe.garmentIds.join('--') === this.selected.garmentIds.join('--'));
    this.root.querySelector<HTMLElement>('#board-variant-label')!.hidden = variants.length < 2;
    const select = this.root.querySelector<HTMLSelectElement>('#board-variant')!;
    select.innerHTML = variants.map(recipe => `<option value="${recipe.key}">${recipe.hem ?? 'Layered convention'}</option>`).join('');
    select.value = this.selected.key;
    this.root.querySelector('#board-title')!.textContent = `${this.selected.name ? `${this.selected.name} / ` : ''}${this.selected.garments.map(garment => garment.name).join(' + ')}`;
    const product = garmentOnlyPreview(this.selected);
    const supplied = suppliedWornPreview(this.selected);
    this.root.querySelector('#board-score')!.innerHTML = scoreDetailsButton(this.selected.outfit, { recipeKey: this.selected.key, boardOnly: Boolean(product) });
    this.root.querySelector('#board-detail')!.innerHTML = product ? `${outfitBoard(this.selected, this.photoFor)}${product.status === 'sweatpants-board-only' ? '<p role="status">Model preview unavailable.</p>' : ''}`
      : `<div class="combination-visuals">${outfitQuickLook(this.selected)}<div>${outfitBoard(this.selected, this.photoFor)}</div></div>`;
    this.root.querySelector('#board-preview-label')!.textContent = this.selected.images
      ? 'MODEL EDITORIAL + GARMENT REFERENCES / NOT A TRY-ON'
      : supplied ? 'SUPPLIED STYLING PHOTO + GARMENT REFERENCES / NOT A TRY-ON'
      : product ? 'GARMENT REFERENCES / NOT A WORN PHOTO' : 'RECOLOURED STYLE PHOTO + GARMENT REFERENCES / NOT A TRY-ON';
    renderOutfitTemplates(this.root);
    const photoButton = this.root.querySelector<HTMLButtonElement>('#board-model')!;
    photoButton.hidden = !this.selected.images && !supplied;
    photoButton.textContent = supplied ? 'View supplied styling photo' : 'View model editorial';
    this.root.querySelector<HTMLButtonElement>('#board-review')!.dataset.reviewCombination = this.selected.garmentIds.join('--');
    this.root.querySelector<HTMLButtonElement>('#board-export')!.dataset.exportRecipe = this.selected.key;
    this.root.querySelector<HTMLElement>('#board-export-status')!.hidden = true;
  }
}
