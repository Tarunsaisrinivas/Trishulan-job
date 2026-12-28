import * as SecureStore from "./credentials";

import { getUsers, saveUsers } from "./storage";

import type { User, UserCategory } from "../types/user";

const ACTIVE_USER_KEY = "trishulan_active_user";

function getCredentialKey(email: string) {
  const safeEmail = email
    .toLowerCase()
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "_");

  return `trishulan_password_${safeEmail}`;
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  category: UserCategory,
) {
  const normalizedEmail = email.trim().toLowerCase();
  const data = await getUsers();

  if (data.users.some((user) => user.email === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  const user: User = {
    id: `user_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    category,
    profileCompleted: false,
    createdAt: new Date().toISOString(),
  };

  await SecureStore.savePassword(user.id, password);

  try {
    data.users.push(user);
    await saveUsers(data);
  } catch (error) {
    await SecureStore.deleteItemAsync(user.id);
    throw error;
  }

  return user;
}

export async function signInUser(
  email: string,
  password: string,
  category: UserCategory,
) {
  const normalizedEmail = email.trim().toLowerCase();
  const data = await getUsers();

  const user = data.users.find(
    (item) => item.email === normalizedEmail && item.category === category,
  );

  if (!user) {
    throw new Error("Account not found for this category.");
  }

  if (!(await SecureStore.matchesPassword(user.id, getCredentialKey(normalizedEmail), password))) {
    throw new Error("Incorrect email or password.");
  }

  // Save currently logged-in user
  await SecureStore.setItemAsync(ACTIVE_USER_KEY, user.id);

  return user;
}

export async function getCurrentUser(): Promise<User | null> {
  const userId = await SecureStore.getItemAsync(ACTIVE_USER_KEY);

  if (!userId) return null;

  const data = await getUsers();

  return data.users.find((user) => user.id === userId) ?? null;
}

export async function signOutUser() {
  await SecureStore.deleteItemAsync(ACTIVE_USER_KEY);
}
