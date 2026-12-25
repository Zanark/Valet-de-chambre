const format = 'valet-sealed-owner-profile';
const base64url = /^[A-Za-z0-9_-]+$/;
const envelopeKeys = ['format', 'version', 'revision', 'nonce', 'ciphertext'];
export const ownerProfileByteLimit = 8 * 1024 * 1024;
export type SealedOwnerProfile = { format: typeof format; version: 1; revision: number; nonce: string; ciphertext: string };

export function validateOwnerEnvelope(value: unknown): SealedOwnerProfile {
  const packet = value as Partial<SealedOwnerProfile> | null;
  if (!packet || typeof packet !== 'object' || Object.keys(packet).length !== envelopeKeys.length
    || !envelopeKeys.every(key => Object.hasOwn(packet, key))
    || packet.format !== format || packet.version !== 1 || typeof packet.revision !== 'number'
    || !Number.isSafeInteger(packet.revision) || packet.revision < 0 || typeof packet.nonce !== 'string' || typeof packet.ciphertext !== 'string'
    || (packet.revision === 0 ? packet.nonce !== '' || packet.ciphertext !== ''
      : packet.nonce.length !== 16 || !base64url.test(packet.nonce) || packet.ciphertext.length < 24
        || packet.ciphertext.length > ownerProfileByteLimit - 256 || packet.ciphertext.length % 4 === 1
        || !base64url.test(packet.ciphertext))) {
    throw new Error('Expected an encrypted Valet owner profile. Never commit a browser export or recovery key.');
  }
  return packet as SealedOwnerProfile;
}

export const ownerProfileAAD = (revision: number): string => `${format}:1:${revision}`;

export function decodeProfileKey(text: string): Uint8Array<ArrayBuffer> {
  const key = text.trim();
  if (key.length !== 43 || !base64url.test(key) || !/[AEIMQUYcgkosw048]$/.test(key)) {
    throw new Error('Enter the full Valet owner profile recovery key.');
  }
  return decodeProfileBytes(key);
}

export function decodeProfileBytes(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
}
