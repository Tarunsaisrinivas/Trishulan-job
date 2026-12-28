import * as SecureStore from "expo-secure-store";

export { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store";

export async function savePassword(id: string, password: string) {
  await SecureStore.setItemAsync(id, password);
}

export async function matchesPassword(id: string, legacyKey: string, password: string) {
  const stored = await SecureStore.getItemAsync(id) ?? await SecureStore.getItemAsync(legacyKey);
  return stored === password;
}
