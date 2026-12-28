import type { HiringData } from "../types/hiring";
import * as Sharing from "expo-sharing";
import { Directory, File, Paths } from "expo-file-system";

import type { UsersData, CandidatesData, CompaniesData } from "../types/user";

const appDirectory = new Directory(Paths.document, "trishulan");

const uploadsDirectory = new Directory(appDirectory, "uploads");

const hiringFile = new File(appDirectory, "hiring.json");
const usersFile = new File(appDirectory, "users.json");
const candidatesFile = new File(appDirectory, "candidates.json");
const companiesFile = new File(appDirectory, "companies.json");

export async function initializeStorage() {
  if (!appDirectory.exists) {
    appDirectory.create({
      idempotent: true,
      intermediates: true,
    });
  }

  if (!uploadsDirectory.exists) {
    uploadsDirectory.create({
      idempotent: true,
      intermediates: true,
    });
  }

  if (!usersFile.exists) {
    usersFile.create({ overwrite: true });
    await usersFile.write(JSON.stringify({ users: [] }, null, 2));
  }

  if (!candidatesFile.exists) {
    candidatesFile.create({ overwrite: true });
    await candidatesFile.write(JSON.stringify({ candidates: [] }, null, 2));
  }

  if (!companiesFile.exists) {
    companiesFile.create({ overwrite: true });
    await companiesFile.write(JSON.stringify({ companies: [] }, null, 2));
  }
}

async function readJSON<T>(file: File): Promise<T> {
  await initializeStorage();

  return JSON.parse(await file.text()) as T;
}

async function writeJSON<T>(file: File, data: T) {
  await initializeStorage();
  await file.write(JSON.stringify(data, null, 2));
}

export async function getUsers(): Promise<UsersData> {
  return readJSON(usersFile);
}

export async function saveUsers(data: UsersData) {
  await writeJSON(usersFile, data);
}

export async function getCandidates(): Promise<CandidatesData> {
  return readJSON(candidatesFile);
}

export async function saveCandidates(data: CandidatesData) {
  await writeJSON(candidatesFile, data);
}

export async function getCompanies(): Promise<CompaniesData> {
  return readJSON(companiesFile);
}

export async function saveCompanies(data: CompaniesData) {
  await writeJSON(companiesFile, data);
}

export async function saveFileToUploads(
  sourceUri: string,
  originalName: string,
): Promise<{ uri: string; name: string }> {
  await initializeStorage();

  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");

  const extension = safeName.includes(".")
    ? safeName.substring(safeName.lastIndexOf("."))
    : "";

  const baseName = extension
    ? safeName.substring(0, safeName.lastIndexOf("."))
    : safeName;

  const fileName = `${baseName}_${Date.now()}${extension}`;

  const sourceFile = new File(sourceUri);
  const destinationFile = new File(uploadsDirectory, fileName);

  if (!sourceFile.exists) {
    throw new Error("The selected document cannot be accessed.");
  }

  await sourceFile.copy(destinationFile);

  if (!destinationFile.exists) {
    throw new Error("Unable to save document to app storage.");
  }

  return {
    uri: destinationFile.uri,
    name: fileName,
  };
}

export function removeUpload(uri: string | null | undefined) {
  if (!uri?.startsWith(uploadsDirectory.uri.replace(/\/$/, "") + "/")) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}

export async function openResume(uri: string, name: string) {
  const file = new File(uri);
  if (!file.exists) throw new Error("Please upload your resume again.");
  try {
    await file.preview();
  } catch {
    if (!await Sharing.isAvailableAsync()) throw new Error("No app can open this resume.");
    await Sharing.shareAsync(uri, { dialogTitle: "Share resume", mimeType: file.type });
  }
}

export async function readHiring(): Promise<HiringData> {
  if (!hiringFile.exists) return { jobs: [], applications: [] };
  return readJSON(hiringFile);
}

export async function writeHiring(data: HiringData) {
  if (!hiringFile.exists) hiringFile.create();
  await writeJSON(hiringFile, data);
}
