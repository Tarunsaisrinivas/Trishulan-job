import type { HiringData } from "../types/hiring";
import type { UsersData, CandidatesData, CompaniesData } from "../types/user";

export async function initializeStorage() {
  if (typeof window !== "undefined") localStorage.getItem("trishulan_users");
}

export async function getUsers(): Promise<UsersData> {
  return JSON.parse(localStorage.getItem("trishulan_users") ?? '{"users":[]}');
}

export async function saveUsers(data: UsersData) {
  localStorage.setItem("trishulan_users", JSON.stringify(data));
}

export async function getCandidates(): Promise<CandidatesData> {
  return JSON.parse(localStorage.getItem("trishulan_candidates") ?? '{"candidates":[]}');
}

export async function saveCandidates(data: CandidatesData) {
  localStorage.setItem("trishulan_candidates", JSON.stringify(data));
}

export async function getCompanies(): Promise<CompaniesData> {
  return JSON.parse(localStorage.getItem("trishulan_companies") ?? '{"companies":[]}');
}

export async function saveCompanies(data: CompaniesData) {
  localStorage.setItem("trishulan_companies", JSON.stringify(data));
}

export async function saveFileToUploads(sourceUri: string, name: string) {
  const blob = await (await fetch(sourceUri)).blob();
  const uri = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  return { uri, name };
}

export function removeUpload() {
  // Browser attachments are stored inline with the profile.
}

export async function openResume(uri: string, name: string) {
  const link = document.createElement("a");
  link.href = uri;
  link.download = name;
  link.click();
}

export async function readHiring(): Promise<HiringData> {
  return JSON.parse(localStorage.getItem("trishulan_hiring") ?? '{"jobs":[],"applications":[]}');
}

export async function writeHiring(data: HiringData) {
  localStorage.setItem("trishulan_hiring", JSON.stringify(data));
}
