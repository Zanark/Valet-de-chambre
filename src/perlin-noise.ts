export function createPerlinNoise(random: () => number = Math.random): (x: number, y: number) => number {
  const permutation = Array.from({ length: 256 }, (_, index) => index);
  for (let i = permutation.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [permutation[i], permutation[j]] = [permutation[j]!, permutation[i]!];
  }
  const wrap = (value: number) => ((value % 8) + 8) % 8;
  const hash = (x: number, y: number) => permutation[(permutation[wrap(x)]! + wrap(y)) & 255]!;
  const gradient = (value: number, x: number, y: number) => (value & 1 ? -x : x) + (value & 2 ? -y : y);
  const fade = (value: number) => value * value * value * (value * (value * 6 - 15) + 10);
  const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
  return (x, y) => {
    const left = Math.floor(x), top = Math.floor(y);
    const dx = x - left, dy = y - top, u = fade(dx), v = fade(dy);
    return mix(
      mix(gradient(hash(left, top), dx, dy), gradient(hash(left + 1, top), dx - 1, dy), u),
      mix(gradient(hash(left, top + 1), dx, dy - 1), gradient(hash(left + 1, top + 1), dx - 1, dy - 1), u),
      v,
    );
  };
}
