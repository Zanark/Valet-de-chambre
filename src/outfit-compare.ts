import { outfitBoard, outfitBoardRecipes, type OutfitBoardRecipe } from './outfit-boards';
import { garmentOnlyPreview, outfitCatalogue, outfitComposition, suppliedWornPreview } from './outfit-catalogue';
import { outfitQuickLook, outfitTemplateNote, renderOutfitTemplates } from './outfit-template';
import { standaloneCosplayFor } from './standalone-cosplay';
import { graphicTeeIds } from './graphic-tees-data';

type Side = 'left' | 'right';

export class OutfitComparison {
  private readonly recipes = outfitBoardRecipes();
  private readonly recipesByKey = new Map(this.recipes.map(recipe => [recipe.key, recipe]));
  private readonly representativeKeys = new Map<string, string>();
  private readonly selected: Record<Side, OutfitBoardRecipe>;

  constructor(private readonly root: HTMLElement, private readonly photoFor: (id: string) => string | undefined,
    current: OutfitBoardRecipe | undefined) {
    const left = current ?? this.recipes[0];
    this.selected = {
      left,
      right: this.recipes.find(recipe => recipe.images && recipe.garmentIds.join('--') !== left.garmentIds.join('--'))!,
    };
    const combinations = outfitCatalogue().map(group => group.variants.find(recipe => recipe.images) ?? group.variants[0]);
    for (const recipe of combinations) this.representativeKeys.set(recipe.garmentIds.join('--'), recipe.key);
    const options = (['long', 'short', 'hoodie', 'sweatshirt', 'mandarin', 'colored-shirts', 'polo', 'traditional', 'shacket-shirt', 'skater', 'layered', 'cosplay', 'graphic-tees'] as const).map(mode =>
      `<optgroup label="${mode === 'long' ? 'Full sleeves' : mode === 'short' ? 'Half sleeves' : mode === 'hoodie' ? 'Hoodies' : mode === 'sweatshirt' ? 'Sweatshirts' : mode === 'mandarin' ? 'Mandarin Collar Full Sleeve Shirts' : mode === 'colored-shirts' ? 'Business Casual' : mode === 'polo' ? 'Oversized Polo Shirts' : mode === 'traditional' ? 'Indian Traditional Wear' : mode === 'shacket-shirt' ? 'Shacket shirts' : mode === 'skater' ? 'Skater fashion' : mode === 'cosplay' ? 'Cosplay' : mode === 'graphic-tees' ? 'Graphic Tees' : 'Layered'}">${combinations.filter(recipe => outfitComposition(recipe) === mode).map(recipe =>
        `<option value="${recipe.key}">${recipe.name ? `${recipe.name} / ` : ''}${recipe.garments.map(garment => garment.name).join(' + ')} / ${recipe.hem ?? 'layered'}</option>`).join('')}</optgroup>`).join('');
    root.innerHTML = `<header class="compare-heading"><div><p class="eyebrow">TWO OUTFITS. ONE VIEW.</p><h2 id="compare-title">Make the <em>comparison.</em></h2></div>
      <div class="compare-toolbar"><label>Display<select id="compare-display"><option value="preview">Model photos and colour previews</option><option value="editorial">Worn photo when available</option><option value="board">Garment boards</option></select></label><button id="compare-swap" class="secondary-button">Swap sides</button></div>
      <details class="compare-notes"><summary>About comparison</summary><div><p>Choose each side independently. All ${combinations.length} garment combinations are available; tucked and untucked are variants, not separate outfits.</p>
        <p>Existing model editorials take priority. Other model previews recolour garment masks on a reused fictional adult photograph; pose, fabric and construction remain approximate, not your exact garments or fit. Garment boards reuse product approximations and your private photo overrides; hem labels are styling instructions, not simulated drape. Comparing does not change or save your current outfit.</p></div></details></header>
      <p id="compare-status" role="status"></p>
      <div class="compare-columns">${(['left', 'right'] as const).map(side =>
        `<section class="compare-side" data-compare-side="${side}" aria-labelledby="compare-${side}-title"><div class="compare-controls" tabindex="0" aria-label="${side === 'left' ? 'Left' : 'Right'} outfit controls"><h3 id="compare-${side}-title">${side === 'left' ? 'Left' : 'Right'} outfit</h3>
          <label for="compare-${side}">Choose ${side} outfit</label><select id="compare-${side}" data-compare-choice="${side}">${options}</select>
          <label id="compare-${side}-hem-label">Styling variant<select id="compare-${side}-hem"></select></label>
          <div id="compare-${side}-copy" class="compare-copy"></div></div>
          <div class="compare-result" id="compare-${side}-result" aria-labelledby="compare-${side}-title"></div></section>`).join('')}</div>`;
    for (const side of ['left', 'right'] as const) {
      this.reflectChoice(side);
      root.querySelector<HTMLSelectElement>(`#compare-${side}`)!.addEventListener('change', event => {
        const key = (event.currentTarget as HTMLSelectElement).value;
        this.selected[side] = this.recipesByKey.get(key)!;
        this.renderSide(side);
        this.renderStatus();
      });
      root.querySelector<HTMLSelectElement>(`#compare-${side}-hem`)!.addEventListener('change', event => {
        this.selected[side] = this.recipesByKey.get((event.currentTarget as HTMLSelectElement).value)!;
        this.renderSide(side); this.renderStatus();
      });
    }
    root.querySelector('#compare-display')!.addEventListener('change', () => this.refresh());
    root.querySelector('#compare-swap')!.addEventListener('click', () => {
      [this.selected.left, this.selected.right] = [this.selected.right, this.selected.left];
      for (const side of ['left', 'right'] as const) this.reflectChoice(side);
      this.refresh();
    });
  }

  refresh(): void {
    this.renderSide('left');
    this.renderSide('right');
    this.renderStatus();
  }

  private renderStatus(): void {
    this.root.querySelector('#compare-status')!.textContent = this.selected.left.garmentIds.join('--') === this.selected.right.garmentIds.join('--')
      ? 'Same outfit on both sides. Choose a different outfit to compare.'
      : 'Left and right choices stay independent. Swap sides to reverse the comparison.';
  }

  private reflectChoice(side: Side): void {
    const selected = this.selected[side];
    const choice = this.root.querySelector<HTMLSelectElement>(`#compare-${side}`)!;
    choice.value = this.representativeKeys.get(selected.garmentIds.join('--'))!;
  }

  private renderSide(side: Side): void {
    const recipe = this.selected[side];
    this.reflectChoice(side);
    const variants = this.recipes.filter(variant => variant.garmentIds.join('--') === recipe.garmentIds.join('--'));
    this.root.querySelector<HTMLElement>(`#compare-${side}-hem-label`)!.hidden = variants.length < 2;
    const hem = this.root.querySelector<HTMLSelectElement>(`#compare-${side}-hem`)!;
    hem.innerHTML = variants.map(variant => `<option value="${variant.key}">${variant.hem ?? 'Layered convention'}</option>`).join('');
    hem.value = recipe.key;
    const display = this.root.querySelector<HTMLSelectElement>('#compare-display')!.value;
    const product = garmentOnlyPreview(recipe);
    const supplied = suppliedWornPreview(recipe);
    const model = !product && (display === 'preview' || (display === 'editorial' && Boolean(recipe.images || supplied)));
    const editorial = model && Boolean(recipe.images);
    const result = this.root.querySelector<HTMLElement>(`#compare-${side}-result`)!;
    result.dataset.recipe = recipe.key;
    result.innerHTML = `<div class="compare-art">${model
      ? outfitQuickLook(recipe)
      : outfitBoard(recipe, this.photoFor)}</div>`;
    const pending = Boolean(result.querySelector('.style-preview-pending'));
    const standalone = standaloneCosplayFor(recipe.garmentIds[0]);
    const styling = supplied || recipe.garmentIds.some(id => graphicTeeIds.has(id)) ? recipe.styling
      : recipe.hem === null ? 'Inner tucked / outer untucked' : recipe.hem === 'tucked' ? 'Tucked styling' : 'Untucked styling';
    this.root.querySelector<HTMLElement>(`#compare-${side}-copy`)!.innerHTML = `<p class="compare-kind">${editorial ? 'Model editorial / approximate fit' : model ? supplied ? 'Supplied styling photo / not a try-on' : pending ? 'Model preview unavailable / garment references retained' : recipe.cosplayId === 'naruto' || recipe.cosplayId === 'ben-10-alien-force' ? 'Unchanged shared photograph / approximate construction and fit' : 'Recoloured model preview / approximate fabric and fit' : recipe.images || supplied ? 'Photographic garment board' : 'Garment board / model editorial not created'}</p>
      <h4>${recipe.name ? `${recipe.name} / ` : ''}${recipe.garments.map(garment => garment.name).join(' + ')}</h4>
      <p>${styling}</p>${product ? `<p>${product.limits}</p>${'stylingDirection' in product ? `<p>${product.stylingDirection}</p>` : ''}` : model ? outfitTemplateNote(recipe) : ''}${standalone ? `<p>${standalone.note}</p>` : ''}`;
    renderOutfitTemplates(result);
  }
}
