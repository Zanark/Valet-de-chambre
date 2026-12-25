export type PrintPixels = { width: number; height: number; data: Uint8ClampedArray };

export function compositeGraphicPrint(
  output: PrintPixels, artwork: PrintPixels, garmentMask: Uint8ClampedArray,
): void {
  if (output.width !== artwork.width || output.height !== artwork.height
    || output.data.length !== artwork.data.length || garmentMask.length !== output.data.length) {
    throw new Error('Graphic artwork and photographic garment mask dimensions must match.');
  }
  let applied = 0;
  for (let offset = 0; offset < output.data.length; offset += 4) {
    const weight = artwork.data[offset + 3] / 255 * garmentMask[offset] / 255;
    if (!weight) continue;
    for (let channel = 0; channel < 3; channel++) {
      output.data[offset + channel] = Math.round(
        output.data[offset + channel] * (1 - weight) + artwork.data[offset + channel] * weight,
      );
    }
    applied++;
  }
  if (!applied) throw new Error('Exact graphic artwork did not intersect the photographed tee mask.');
}
