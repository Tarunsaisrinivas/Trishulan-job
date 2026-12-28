export async function getItemAsync(key: string) {
  return sessionStorage.getItem(key);
}

export async function setItemAsync(key: string, value: string) {
  sessionStorage.setItem(key, value);
}

export async function deleteItemAsync(key: string) {
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" }, key, 256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export async function savePassword(id: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt);
  localStorage.setItem(id, JSON.stringify({ salt: Array.from(salt), hash }));
}

export async function matchesPassword(id: string, legacyKey: string, password: string) {
  const saved = localStorage.getItem(id);
  if (!saved) return false;
  const { salt, hash } = JSON.parse(saved);
  return await derive(password, new Uint8Array(salt)) === hash;
}
