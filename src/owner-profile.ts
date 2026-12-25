import { decodeProfileBytes, decodeProfileKey, ownerProfileAAD, ownerProfileByteLimit, validateOwnerEnvelope } from './owner-profile-envelope';
import { validateOwnerProfile, type OwnerProfileData } from './owner-profile-data';

declare const __VALET_OWNER_PROFILE_REVISION__: number;
declare const __VALET_OWNER_PROFILE_DIGEST__: string;

export const ownerProfileRevision = typeof __VALET_OWNER_PROFILE_REVISION__ === 'undefined' ? 0 : __VALET_OWNER_PROFILE_REVISION__;

export async function openOwnerProfile(recoveryKey: string): Promise<OwnerProfileData> {
  const rawKey = decodeProfileKey(recoveryKey);
  const digest = __VALET_OWNER_PROFILE_DIGEST__;
  const response = await fetch(`${import.meta.env.BASE_URL}owner-profile-${digest}.json`, { credentials: 'omit' });
  if (!response.ok) throw new Error('The published owner profile could not be loaded. Nothing was changed.');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > ownerProfileByteLimit) throw new Error('The published owner profile is too large.');
  const sha = await crypto.subtle.digest('SHA-256', bytes);
  if (Array.from(new Uint8Array(sha), value => value.toString(16).padStart(2, '0')).join('') !== digest) {
    throw new Error('The published owner profile changed. Reload and try again.');
  }
  const decoder = new TextDecoder();
  const packet = validateOwnerEnvelope(JSON.parse(decoder.decode(bytes)));
  if (packet.revision !== ownerProfileRevision) throw new Error('The published owner profile revision differs from this site.');
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  let plaintext;
  try {
    plaintext = await crypto.subtle.decrypt({
      name: 'AES-GCM', iv: decodeProfileBytes(packet.nonce), additionalData: new TextEncoder().encode(ownerProfileAAD(packet.revision)),
    }, key, decodeProfileBytes(packet.ciphertext));
  } catch { throw new Error('The recovery key did not unlock this profile. Nothing was changed.'); }
  return validateOwnerProfile(JSON.parse(decoder.decode(plaintext)));
}
