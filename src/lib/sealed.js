// Hides the text of a link from whoever reads it. The key travels in the same link, so this is
// a wrapped present and not a lock: it stops a glance, not somebody who studies this code.
const KEY_BYTES = 4;

const fingerprint = (bytes) => {
  let hash = 0x811c9dc5;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193);
  return hash >>> 0;
};

/** The same operation wraps and unwraps. */
const mix = (bytes, key) => {
  let state = key;
  return bytes.map((byte) => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return byte ^ ((value ^ (value >>> 14)) & 255);
  });
};

/** The text as letters that are safe in a link. The same text always gives the same letters. */
export const seal = (text) => {
  const bytes = new TextEncoder().encode(text);
  const key = fingerprint(bytes);
  const all = [...Array.from({ length: KEY_BYTES }, (_, i) => (key >>> (i * 8)) & 255), ...mix(bytes, key)];
  return btoa(String.fromCharCode(...all)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/** The text of `seal`, or `null` if the letters are cut or changed. */
export const unseal = (letters) => {
  try {
    const all = Uint8Array.from(atob(letters.replace(/-/g, "+").replace(/_/g, "/")), (letter) => letter.charCodeAt(0));
    const key = all.slice(0, KEY_BYTES).reduce((sum, byte, i) => sum + byte * 256 ** i, 0);
    const bytes = mix(all.slice(KEY_BYTES), key);
    return fingerprint(bytes) === key ? new TextDecoder().decode(bytes) : null;
  } catch {
    return null;
  }
};
