import { initialLife, validateLife, type LifeState } from './life';

const database = 'valet-private-wardrobe';
const store = 'private';
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    let abandoned = false;
    request.onupgradeneeded = () => { request.result.createObjectStore(store); };
    request.onblocked = () => { abandoned = true; reject(new Error('Another tab is blocking private storage. Close that tab and reload; nothing was replaced.')); };
    request.onerror = () => reject(request.error ?? new Error('Private storage could not open.'));
    request.onsuccess = () => {
      if (abandoned) request.result.close();
      else {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      }
    };
  });
}
export async function readLife(): Promise<LifeState> {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const request = tx.objectStore(store).get('wardrobe');
      let value: unknown;
      request.onsuccess = () => { value = request.result; };
      tx.oncomplete = () => {
        try { resolve(value === undefined ? initialLife() : validateLife(value)); } catch (error) { reject(error); }
      };
      tx.onabort = () => reject(tx.error ?? new Error('Private wardrobe could not be read.'));
      tx.onerror = () => reject(tx.error ?? new Error('Private wardrobe could not be read.'));
    });
  } finally { db.close(); }
}
export async function writeLife(next: LifeState, expected: number, replace = false): Promise<LifeState> {
  validateLife(next);
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite'), collection = tx.objectStore(store);
      const request = collection.get('wardrobe');
      let failure: Error | undefined;
      let committed: LifeState;
      request.onsuccess = () => {
        try {
          const previous: unknown = request.result;
          if (!replace && previous !== undefined && validateLife(previous).revision !== expected) {
            throw new Error('Another tab changed the private wardrobe. Export this draft, then reload before saving again.');
          }
          const revision = replace ? (previous && typeof previous === 'object' && 'revision' in previous
            && Number.isSafeInteger(previous.revision) ? Number(previous.revision) : expected) : expected;
          committed = { ...next, revision: revision + 1 };
          collection.put(committed, 'wardrobe');
        } catch (error) {
          failure = error instanceof Error ? error : new Error('Private wardrobe save failed.');
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(committed);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error('Private wardrobe save was aborted.'));
      tx.onerror = () => reject(failure ?? tx.error ?? new Error('Private wardrobe save failed.'));
    });
  } finally { db.close(); }
}

export function photoColors(source: CanvasImageSource): string[] {
  const sample = document.createElement('canvas'); sample.width = 32; sample.height = 32;
  const small = sample.getContext('2d', { willReadFrequently: true });
  if (!small) throw new Error('Local palette processing is unavailable.');
  small.drawImage(source, 0, 0, 32, 32);
  const pixels = small.getImageData(0, 0, 32, 32).data, buckets = new Map<string, number>();
  for (let i = 0; i < pixels.length; i += 4) {
    const color = '#' + [pixels[i], pixels[i + 1], pixels[i + 2]].map(n => Math.min(255, Math.round(n / 32) * 32).toString(16).padStart(2, '0')).join('');
    buckets.set(color, (buckets.get(color) ?? 0) + 1);
  }
  return [...buckets].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([color]) => color);
}

export async function preparePhoto(file: File): Promise<{ data: string; colors: string[] }> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG or WebP under 12 MB. SVG and other formats are not accepted.');
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 32_000_000) throw new Error('Choose a photograph of at most 32 megapixels.');
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Local photo processing is unavailable in this browser.');
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let data = canvas.toDataURL('image/jpeg', .84);
    if (data.length > 900_000) data = canvas.toDataURL('image/jpeg', .65);
    if (data.length > 900_000) throw new Error('This photo remains too large after compression. Choose a smaller image.');
    return { data, colors: photoColors(canvas) };
  } finally { bitmap.close(); }
}

export async function verifyBackupPhotos(state: LifeState): Promise<void> {
  for (const data of Object.values(state.photos)) {
    const image = new Image(); image.src = data;
    await image.decode();
    if (image.naturalWidth > 1200 || image.naturalHeight > 1200) throw new Error('Backup contains an oversized photo.');
  }
}
export function downloadJson(name: string, value: unknown): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = name;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
