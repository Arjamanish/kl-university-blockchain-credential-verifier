/**
 * Computes SHA-256 hash of an ArrayBuffer or File using standard Web Crypto API.
 */
export async function computeSHA256(data: ArrayBuffer | File): Promise<string> {
  let buffer: ArrayBuffer;
  if (data instanceof File) {
    buffer = await data.arrayBuffer();
  } else {
    buffer = data;
  }
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Truncates an Ethereum address or hash for UI display
 */
export function truncateHash(hash: string, start = 6, end = 4): string {
  if (!hash) return '';
  if (hash.length <= start + end) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}
