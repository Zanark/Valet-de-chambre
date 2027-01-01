import { fashionReviewIfAvailable, scoreEdition, scoreRubric } from './fashion-score';
import { validateLife, type LifeState } from './life';
import { downloadJson } from './private-store';
import type { Preferences } from './storage';
import { catalogueImageCoverage, combinationRating, combinationRatingKey, explicitCombinationRating, garmentCombinationKey, legacyCombinationKey, outfitCatalogue, suppliedWornPreview } from './outfit-catalogue';
import { describeOutfit, garmentQuantity, hasOutfitArtwork, outfitCombinations, outfitGarmentIds, outfitKey, outfitLabel, outfitMode, wardrobe } from './wardrobe';
import { missingOliveCheckTemplate, nativePhotoTemplateMetadata, photographicPreviewPending, photoTemplateFor } from './outfit-template';
import { onboardedEntries } from './onboarded-garments.generated';
import { editorialAsset, editorialPath, editorialRevision } from './editorial-assets';
import { garmentBackReferenceName, garmentImageName } from './garment-art';

export type PreferenceExportInput = {
  preferences: Preferences;
  privateData: LifeState;
  session: Record<string, unknown>;
  storageWarnings: string[];
};

export function captureFormDrafts(root: HTMLElement) {
  return Object.fromEntries([...root.querySelectorAll<HTMLFormElement>('form[id]')].map(form => [
    form.id,
    [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]')].map(input => ({
      name: input.name,
      type: input.type,
      ...(input instanceof HTMLInputElement && ['checkbox', 'radio'].includes(input.type) ? { checked: input.checked } : {}),
      value: input instanceof HTMLInputElement && input.type === 'file'
          ? [...(input.files ?? [])].map(file => ({ name: file.name, type: file.type, bytes: file.size, lastModified: file.lastModified }))
          : input instanceof HTMLSelectElement && input.multiple ? [...input.selectedOptions].map(option => option.value) : input.value,
    })),
  ]));
}

type CatalogueRecipe = ReturnType<typeof outfitCatalogue>[number]['variants'][number];

function exportPreviewFields(recipe?: CatalogueRecipe) {
  const unavailable = recipe ? missingOliveCheckTemplate(recipe) : undefined;
  const template = recipe && !recipe.images && !suppliedWornPreview(recipe) && !unavailable && !photographicPreviewPending(recipe) ? photoTemplateFor(recipe) : undefined;
  return {
    modelPreview: recipe?.modelPreview ?? null,
    template: template ? {
      kind: template.fixedPhotograph ? 'shared-photographic-preview' : 'masked-photographic-colour-preview',
      fixedPhotograph: template.fixedPhotograph ?? false, sourcePhoto: template.photo, sourceSHA256: template.sha256,
      style: template.family, masks: template.masks, garmentIds: recipe!.garmentIds, hem: recipe!.hem,
      ...nativePhotoTemplateMetadata(template),
      ...(template.sleeves ? { sleeves: template.sleeves, availableSleeves: template.availableSleeves } : {}),
      ...(template.preserveTopPattern ? { preserveTopPattern: true } : {}),
      ...(template.crop ? { crop: template.crop } : {}),
      ...(template.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
      ...(template.contrastTrim ? { contrastTrim: template.contrastTrim } : {}),
      approximate: true, limits: template.limits, generatedImageFiles: 0,
    } : null,
    ...(unavailable ? { templateUnavailable: unavailable } : {}),
  };
}

function exportCatalogue() {
  const recipes = new Map(outfitCatalogue().flatMap(group => group.variants.flatMap(variant =>
    variant.privateOutfitKeys.map(key => [key, variant] as const))));
  return {
    imageCoverage: catalogueImageCoverage,
    choices: outfitCombinations().map(outfit => {
      const key = outfitKey(outfit), recommendation = describeOutfit(outfit);
      const recipe = recipes.get(key);
      return {
        key, outfit, garmentIds: outfitGarmentIds(outfit), label: outfitLabel(outfit), mode: outfitMode(outfit), artworkAvailable: hasOutfitArtwork(outfit),
        combinationKey: garmentCombinationKey(outfit),
        ...(recipe?.accessoryId ? { accessoryId: recipe.accessoryId } : {}),
        ...exportPreviewFields(recipe),
        fashionAssessment: fashionReviewIfAvailable(outfit),
        recommendation: {
          title: recommendation.title, status: recommendation.status, rank: recommendation.score,
          mood: recommendation.mood, reason: recommendation.reason,
          principle: recommendation.principle, focalPoint: recommendation.focalPoint,
        },
      };
    }),
  };
}

let cachedCatalogue: ReturnType<typeof exportCatalogue> | undefined;
let cachedAuthoredSource: string | undefined;

export function preferenceExport(input: PreferenceExportInput, includePhotos = false, exportedAt = new Date().toISOString()) {
  const preferences = structuredClone(input.preferences);
  const privateData = structuredClone(validateLife(input.privateData));
  const storedPhotoKeys = Object.keys(privateData.photos);
  if (!includePhotos) privateData.photos = {};
  const saved = new Set(preferences.saved.map(outfitKey));
  // Only immutable published metadata is cached; each download owns its copies.
  const checkedIds = ['blue-ivory-checked-shacket', 'olive-black-checked-shacket'];
  const authoredSource = JSON.stringify(onboardedEntries);
  if (!cachedCatalogue || authoredSource !== cachedAuthoredSource) {
    cachedCatalogue = exportCatalogue();
    cachedAuthoredSource = authoredSource;
  }
  const catalogue = structuredClone(cachedCatalogue);
  const checkedRecipes = new Map(outfitCatalogue().flatMap(group => group.variants)
    .filter(recipe => recipe.garmentIds.some(id => checkedIds.includes(id)))
    .flatMap(recipe => recipe.privateOutfitKeys.map(key => [key, recipe] as const)));
  for (const choice of catalogue.choices) {
    if (choice.outfit.outerId && checkedIds.includes(choice.outfit.outerId)) {
      Object.assign(choice, structuredClone(exportPreviewFields(checkedRecipes.get(choice.key))));
    }
  }
  return {
    format: 'valet-preference-handoff',
    version: 1,
    exportedAt,
    privacy: {
      privateFile: true,
      publicationRequiresReview: true,
      purpose: 'Keep a private copy of your current preferences. Downloading it does not publish, import or change scores.',
      photosIncluded: includePhotos,
      storedPhotoKeys,
      omittedPhotoKeys: includePhotos ? [] : storedPhotoKeys,
    },
    scope: [
      'Snapshot of this tab, not a click-by-click history or a record of other tabs, devices or deleted choices.',
      'Includes private notes and history. Review and remove private content before any public commit.',
      'Tool forms contain current or last-seen values, not proof of submission or approval. Pending file contents are not included.',
      'Tools > Backup & restore can import garment prices and shopping links from this handoff. Keep the separate private tools backup for full private-tools restore.',
      'Optional garmentSpending contains locally entered INR amounts and HTTP(S) shopping links. Missing amount means unknown; zero is recorded. Links are not fetched. These private costs are not a valuation or an automatic shopping history.',
      'Accessories, Others, Athletic, Footwear and Haberdashery belts stay in owned inventory without outfit choices, personal ratings or fashion assessments. Accessory close-ups are not outfit previews. Footwear quantities and prices are per pair.',
      'Garment combinations count once; tucked and untucked are variants. Explicit combination ratings take priority on both hems without replacing original exact variant ratings. Artwork availability and reviewed status are independent.',
      'Personal ratings (1-5), authored fashion scores (0-100) and authored ranks (0-12) remain separate. Automatic tools use owned clothes and ratings; shared-piece inference is tentative, not a predicted rating. Today’s Pick excludes personal 1-2-star looks, favours likes among equally fresh choices and uses issued-suggestion history, never inferred actual wear. Legacy diary, laundry, blocks and plans are preserved but do not guide automatic suggestions.',
    ],
    storageWarnings: [...input.storageWarnings],
    preferences,
    privateTools: privateData,
    session: structuredClone(input.session),
    inventory: structuredClone(wardrobe).map(garment => {
      const quantity = garmentQuantity(garment.id);
      const back = garmentBackReferenceName(garment.id);
      if (!back) return quantity > 1 ? { ...garment, quantity } : garment;
      return {
        ...garment, ...(quantity > 1 ? { quantity } : {}),
        productReferences: [
          ['front', garmentImageName(garment.id)], ['back', back],
        ].map(([side, asset]) => ({
          side, repositoryPath: `public/${editorialPath(asset)}`, url: editorialAsset(asset),
          revision: editorialRevision(asset),
        })),
      };
    }),
    assessmentEdition: structuredClone(scoreEdition),
    assessmentRubric: structuredClone(scoreRubric),
    imageCoverage: catalogue.imageCoverage,
    combinationChoices: outfitCatalogue().map(group => ({
      key: group.key, variants: group.variants.map(variant => variant.key),
      ...(combinationRatingKey(group.key) !== group.key ? { ratingKey: combinationRatingKey(group.key) } : {}),
      ...(legacyCombinationKey(group.key) ? { legacyCombinationKey: legacyCombinationKey(group.key) } : {}),
      personalRating: combinationRating(group, privateData.ratings, privateData.combinationRatings) ?? null,
      explicitCombinationRating: explicitCombinationRating(group.key, privateData.combinationRatings) ?? null,
    })),
    outfitChoices: catalogue.choices.map(choice => ({
      ...choice,
      saved: saved.has(choice.key),
      personalRating: privateData.ratings[choice.key] ?? null,
      effectivePersonalRating: explicitCombinationRating(choice.combinationKey, privateData.combinationRatings) ?? privateData.ratings[choice.key] ?? null,
      favoriteWearEntryIds: privateData.diary.filter(entry => entry.favorite && outfitKey(entry) === choice.key).map(entry => entry.id),
      blocked: privateData.blocked.includes(choice.key),
    })),
    retiredOutfitChoices: outfitCombinations(true).filter(outfit => !outfit.outerId && checkedIds.includes(outfit.topId)).map(outfit => {
      const key = outfitKey(outfit);
      return {
        key, outfit, garmentIds: outfitGarmentIds(outfit), label: outfitLabel(outfit),
        retired: true, selectable: false, template: null,
        templateUnavailable: 'Owner withdrew closed checked-shacket styling and its rejected model photographs. Private identity retained.',
        fashionAssessment: fashionReviewIfAvailable(outfit),
        saved: saved.has(key), personalRating: privateData.ratings[key] ?? null,
        effectivePersonalRating: privateData.combinationRatings[garmentCombinationKey(outfit)] ?? privateData.ratings[key] ?? null,
      };
    }),
  };
}

export function setupPreferenceExport(root: HTMLElement, read: () => PreferenceExportInput): void {
  root.insertAdjacentHTML('beforeend', `<dialog id="export-dialog" aria-labelledby="export-title" aria-describedby="export-description">
    <form method="dialog"><button class="secondary-button" autofocus>Close export</button></form>
    <p class="eyebrow">YOUR CHOICES, TO KEEP</p><h2 id="export-title">Take your preferences.</h2>
    <p id="export-description">One private JSON file with saved outfits, your ratings, optional garment spending and shopping links, legacy diary and calendar records, garment photos if selected, theme, current selections, optional maintenance drafts and complete owned-outfit image coverage. Spending tags are optional; ongoing outfit tools need only clothes and outfit ratings. AI scores stay separate from your scores.</p>
    <p><strong>Keep this file private.</strong> It includes notes and history. To transfer prices and shopping links, choose this file in Tools &gt; Backup &amp; restore on the target device. Downloading it does not publish anything.</p>
    <p>This is a snapshot of this tab, not past clicks or deleted choices. Unsubmitted file contents are not included. Use the separate private tools backup for in-app restore.</p>
    <label class="lock-option"><input id="export-photos" type="checkbox"> Include stored personal photos (larger, private file)</label>
    <button id="download-preferences" class="primary-button">Download my data</button>
    <p id="export-status" role="status" hidden></p>
  </dialog>`);
  const dialog = root.querySelector<HTMLDialogElement>('#export-dialog')!;
  const status = dialog.querySelector<HTMLElement>('#export-status')!;
  root.querySelector('#export-data')!.addEventListener('click', () => {
    status.hidden = true;
    dialog.querySelector<HTMLInputElement>('#export-photos')!.checked = false;
    dialog.showModal();
  });
  dialog.querySelector('#download-preferences')!.addEventListener('click', () => {
    try {
      const data = preferenceExport(read(), dialog.querySelector<HTMLInputElement>('#export-photos')!.checked);
      downloadJson(`valet-preferences-${data.exportedAt.replace(/[:.]/g, '-')}.json`, data);
      status.setAttribute('role', 'status');
      status.textContent = `Download requested. Keep the JSON file private.${data.storageWarnings.length ? ` Storage warnings are included: ${data.storageWarnings.join(' ')}` : ''}`;
    } catch (error) {
      console.warn('Preference export could not be prepared.', error);
      status.setAttribute('role', 'alert');
      status.textContent = `Export failed. ${error instanceof Error ? error.message : 'The download could not be prepared.'} No complete export was confirmed; try again.`;
    }
    status.hidden = false;
  });
}
