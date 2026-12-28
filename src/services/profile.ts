import type { User } from "../types/user";
import { getCurrentUser } from "./auth";
import {
  getCandidates, getCompanies, getUsers, saveCandidates, saveCompanies,
  saveUsers, saveFileToUploads, removeUpload,
} from "./storage";

export const experienceOptions = [
  "Fresher", "Less than 1 year", "1–3 years", "3–5 years", "5+ years",
];

export interface Profile {
  name: string;
  image: string | null;
  phone: string;
  skills: string;
  experience: string;
  resume: string | null;
  resumeName: string;
  website: string;
  industry: string;
  location: string;
  about: string;
}

export async function loadProfile(user: User): Promise<Profile> {
  const matches = (item: { userId: string }) => item.userId === user.id;
  const candidate = user.category === "job_seeker"
    ? (await getCandidates()).candidates.find(matches) : undefined;
  const company = user.category === "company"
    ? (await getCompanies()).companies.find(matches) : undefined;
  return {
    name: company?.companyName ?? candidate?.name ?? user.name,
    image: company?.logo ?? candidate?.photo ?? null,
    phone: candidate?.phone ?? "",
    skills: candidate?.skills?.join(", ") ?? "",
    experience: candidate?.experience ?? experienceOptions[0],
    resume: candidate?.resume ?? null,
    resumeName: candidate?.resumeName ?? candidate?.resume?.split("/").pop() ?? "",
    website: company?.website ?? "",
    industry: company?.industry ?? "",
    location: company?.location ?? "",
    about: company?.about ?? "",
  };
}

function validate(user: User, draft: Profile) {
  const profile = { ...draft, name: draft.name.trim(), phone: draft.phone.trim() };
  if (profile.name.length < 3) throw new Error("Enter a name with at least 3 characters.");
  if (user.category === "job_seeker") {
    const digits = profile.phone.replace(/\D/g, "");
    if (!/^\+?[\d ()-]+$/.test(profile.phone) || digits.length < 10 || digits.length > 15) {
      throw new Error("Enter a phone number with 10 to 15 digits.");
    }
    profile.skills = [...new Set(profile.skills.split(",").map(skill => skill.trim()).filter(Boolean))].join(", ");
  } else {
    profile.industry = draft.industry.trim();
    profile.location = draft.location.trim();
    profile.about = draft.about.trim();
    profile.website = draft.website.trim();
    if (profile.website && !/^https?:\/\//i.test(profile.website)) {
      profile.website = "https://" + profile.website;
    }
    if (profile.website && !/^https?:\/\/[^\s/]+\.[^\s/]+(\/[^\s]*)?$/i.test(profile.website)) {
      throw new Error("Enter a valid website such as example.com.");
    }
  }
  return profile;
}

function cleanup(uri: string | null) {
  try {
    removeUpload(uri);
  } catch (error) {
    console.warn("Could not remove unused attachment", error);
  }
}

export async function saveProfile(user: User, draft: Profile) {
  if ((await getCurrentUser())?.id !== user.id) throw new Error("Please sign in again.");
  const profile = validate(user, draft);
  const previous = await loadProfile(user);
  const uploads: string[] = [];
  const persist = async (uri: string | null, old: string | null, name: string) => {
    if (!uri || uri === old) return uri;
    const file = await saveFileToUploads(uri, name);
    uploads.push(file.uri);
    return file.uri;
  };

  try {
    profile.image = await persist(profile.image, previous.image, "profile.jpg");
    profile.resume = await persist(profile.resume, previous.resume, profile.resumeName);
    const users = await getUsers();
    const account = users.users.find(item => item.id === user.id);
    if (!account) throw new Error("Account unavailable.");
    const identity = { userId: user.id, email: user.email, createdAt: user.createdAt };
    const updateAccount = async () => {
      account.name = profile.name;
      account.profileCompleted = true;
      await saveUsers(users);
    };
    if (user.category === "company") {
      const data = await getCompanies();
      const companies = data.companies.filter(item => item.userId !== user.id);
      companies.push({
        ...identity, companyName: profile.name, logo: profile.image,
        website: profile.website, industry: profile.industry,
        location: profile.location, about: profile.about,
      });
      await saveCompanies({ companies });
      await updateAccount().catch(async error => {
        await saveCompanies(data);
        throw error;
      });
    } else {
      const data = await getCandidates();
      const candidates = data.candidates.filter(item => item.userId !== user.id);
      candidates.push({
        ...identity, name: profile.name, phone: profile.phone, experience: profile.experience,
        skills: profile.skills ? profile.skills.split(", ") : [], photo: profile.image,
        resume: profile.resume, resumeName: profile.resume ? profile.resumeName : null,
      });
      await saveCandidates({ candidates });
      await updateAccount().catch(async error => {
        await saveCandidates(data);
        throw error;
      });
    }
  } catch (error) {
    uploads.forEach(cleanup);
    throw error;
  }
  if (previous.image !== profile.image) cleanup(previous.image);
  if (previous.resume !== profile.resume) cleanup(previous.resume);
  return profile;
}
