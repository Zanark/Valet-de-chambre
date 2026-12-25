import { describe, expect, it } from 'vitest';
import { outfitKey, validOutfit, type Outfit } from '../src/wardrobe';
import { changeStyleLook, initialStyleLook, matchStyleLook, styleFamilies, styleOptions } from '../src/style-selection';

const defaultLook = (style: string) => initialStyleLook(style, { topId: 'white-tee', bottomId: 'black-cargos' });

describe('Style clothing pickers', () => {
  it('normalizes illustrative defaults to selectable outfits with the same keys', () => {
    const starter = { topId: 'sand-tee', bottomId: 'black-cargos', layered: true };
    for (const { id } of styleFamilies) expect(validOutfit(initialStyleLook(id, starter).outfit), id).toBe(true);
    expect(initialStyleLook('minimal', starter).outfit).toEqual({ topId: 'lilac-tee', bottomId: 'blue-jeans' });
  });

  it('keeps one compatible set of bottoms and does not replace a valid selection', () => {
    const style = 'grunge';
    const white = defaultLook(style);
    expect(white.pieces).toMatchObject({ top: 'lilac-tee', outer: 'white-half-sleeve', bottom: 'blue-jeans' });
    expect(styleOptions(style, white, 'bottom')).not.toContain('black-cargos');

    const charcoal = changeStyleLook(style, white, 'outer', 'charcoal-half-sleeve');
    expect(charcoal.pieces).toEqual({ ...white.pieces, outer: 'charcoal-half-sleeve' });
    expect(styleOptions(style, charcoal, 'bottom')).toEqual(expect.arrayContaining([
      'black-cargos', 'blue-jeans', 'grey-pleated-joggers', 'olive-green-carpenter-jeans',
    ]));
    const carpenter = changeStyleLook(style, charcoal, 'bottom', 'olive-green-carpenter-jeans');
    expect(validOutfit(carpenter.outfit)).toBe(true);
    expect(carpenter.pieces).toEqual({ ...charcoal.pieces, bottom: 'olive-green-carpenter-jeans' });

    const olive = changeStyleLook(style, carpenter, 'outer', 'olive-half-sleeve');
    expect(olive.pieces).toMatchObject({ top: 'white-tee', outer: 'olive-half-sleeve' });
    expect(validOutfit(olive.outfit)).toBe(true);
    expect(styleOptions(style, olive, 'bottom')).toContain(olive.pieces.bottom);
  });

  it('returns from the integrated Skater top without treating its sleeve as another garment', () => {
    const style = 'grunge';
    const stitched = changeStyleLook(style, defaultLook(style), 'top', 'spider-man-stitched-top');
    expect(stitched.pieces.outer).toBe('');
    expect(styleOptions(style, stitched, 'bottom').sort()).toEqual(['black-cargo-joggers', 'black-cargos', 'deep-charcoal-cargos']);
    expect(styleOptions(style, stitched, 'hem')).toEqual(['untucked']);
    const back = changeStyleLook(style, stitched, 'top', 'lilac-tee');
    expect(back.pieces.outer).not.toBe('');
    expect(validOutfit(back.outfit)).toBe(true);
    expect(matchStyleLook(style, { ...stitched.outfit, tuck: 'tucked' })).toBeUndefined();
  });

  it('keeps named jackets and checked shackets in their exact supported scopes', () => {
    const cosplay = 'cosplay';
    const jacket = changeStyleLook(cosplay, defaultLook(cosplay), 'outer', 'ben-10-alien-force-jacket');
    expect(jacket.pieces.top).toBe('');
    expect(styleOptions(cosplay, jacket, 'bottom').sort()).toEqual(['black-cargos', 'indigo-cargo-jeans']);
    expect(styleOptions(cosplay, jacket, 'hem')).toEqual(['untucked']);
    const indigo = changeStyleLook(cosplay, jacket, 'bottom', 'indigo-cargo-jeans');
    expect(outfitKey(indigo.outfit)).not.toBe(outfitKey(jacket.outfit));
    expect(indigo.outfit).not.toHaveProperty('outerId');

    const shacket = 'autumn-shacket';
    const blue = changeStyleLook(shacket, defaultLook(shacket), 'outer', 'blue-ivory-checked-shacket');
    const black = changeStyleLook(shacket, blue, 'bottom', 'deep-black-straight-jeans');
    const olive = changeStyleLook(shacket, black, 'outer', 'olive-black-checked-shacket');
    expect(olive.pieces).toMatchObject({ top: black.pieces.top, outer: 'olive-black-checked-shacket', bottom: 'black-cargos' });
    expect(styleOptions(shacket, olive, 'bottom')).toEqual(['black-cargos']);
  });

  it('keeps optional Graphic Tee layers and existing exact private keys independent', () => {
    const style = 'graphic-tees';
    const standalone = defaultLook(style);
    const layered = changeStyleLook(style, standalone, 'top', 'white-tee');
    expect(layered.pieces).toEqual({ ...standalone.pieces, top: 'white-tee', hem: 'tucked' });
    expect(outfitKey(layered.outfit)).not.toBe(outfitKey(standalone.outfit));
    expect(changeStyleLook(style, layered, 'top', '').outfit).toEqual(standalone.outfit);

    const reference: Outfit = { topId: 'white-tee', bottomId: 'black-cargos', layered: true };
    const explicit = { ...reference, shortSleeveColor: 'charcoal' as const };
    expect(matchStyleLook('grunge', reference)?.outfit).toEqual(reference);
    expect(matchStyleLook('grunge', explicit)?.outfit).toEqual(explicit);
  });
});
