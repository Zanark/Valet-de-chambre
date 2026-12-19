import { outfitKey, validOutfit, type Outfit } from './wardrobe';

export type SavedLook = Outfit & { id: string };
export type Preferences = { outfit: Outfit; saved: SavedLook[]; theme: 'light' | 'dark'; surfaceStrength?: number; perlinStrength?: number; garmentTransparency?: number };
const key = 'valet-wardrobe-v1';
export const initialPreferences = (): Preferences => ({
  outfit: { topId: 'sand-tee', bottomId: 'black-cargos', layered: true },
  saved: [],
  theme: 'light',
});

export function loadPreferences(storage: Pick<Storage, 'getItem'>): Preferences {
  const raw = storage.getItem(key);
  if (raw === null) return initialPreferences();
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== 'object') throw new Error('Saved wardrobe data is invalid.');
  const value = data as Record<string, unknown>;
  if (!validOutfit(value.outfit) || !Array.isArray(value.saved)
    || !value.saved.every((look: unknown) => validOutfit(look) && 'id' in look && look.id === outfitKey(look))
    || !['light', 'dark'].includes(String(value.theme))
    || (value.surfaceStrength !== undefined && (typeof value.surfaceStrength !== 'number'
      || !Number.isFinite(value.surfaceStrength) || value.surfaceStrength < 0 || value.surfaceStrength > 200))
    || (value.perlinStrength !== undefined && (typeof value.perlinStrength !== 'number'
      || !Number.isFinite(value.perlinStrength) || value.perlinStrength < 0 || value.perlinStrength > 100))
    || (value.garmentTransparency !== undefined && (typeof value.garmentTransparency !== 'number'
      || !Number.isFinite(value.garmentTransparency) || value.garmentTransparency < 0 || value.garmentTransparency > 100))) {
    throw new Error('Saved wardrobe data is from an unsupported version.');
  }
  return data as Preferences;
}

export function savePreferences(storage: Pick<Storage, 'setItem'>, value: Preferences): void {
  storage.setItem(key, JSON.stringify(value));
}
