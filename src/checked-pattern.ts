import checkedOvershirts from './checked-overshirts.json' with { type: 'json' };

const patterns: Record<string, { palette: string[] }> = checkedOvershirts;

export function checkedPattern(id: string) {
  return patterns[id];
}

export function checkedColour(id: string, x: number, y: number): string | undefined {
  const garment = checkedPattern(id);
  if (!garment) return undefined;
  if (id === 'blue-ivory-checked-shacket' || id === 'olive-black-checked-shacket') {
    const column = Math.floor(x / 38) % 2, row = Math.floor(y / 38) % 2;
    return garment.palette[column === row ? column : 2];
  }
  const column = Math.floor(x / 23) % 4;
  const row = Math.floor(y / 23) % 4;
  if (id === 'grey-red-checked-shirt') {
    if (x % 46 < 2 || y % 46 < 2) return garment.palette[3];
    return garment.palette[column % 2 === row % 2 ? column % 2 ? 2 : 1 : 0];
  }
  return garment.palette[column === row ? 0 : (column + row) % 3 === 0 ? 2 : column % 2 === row % 2 ? 3 : 1];
}
