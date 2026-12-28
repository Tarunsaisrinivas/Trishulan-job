import type { Application, HiringData, JobFields, Status, Workspace } from "../types/hiring";
import type { User, UserCategory } from "../types/user";
import { getCurrentUser } from "./auth";
import { getCandidates, getCompanies, readHiring, writeHiring } from "./storage";

async function account(category: UserCategory, expectedId?: string) {
  const user = await getCurrentUser();
  if (!user || user.category !== category || !user.profileCompleted ||
      (expectedId && expectedId !== user.id)) {
    throw new Error("Please sign in with the correct account.");
  }
  return user;
}

export async function loadWorkspace(user: User): Promise<Workspace> {
  const company = user.category === "company";
  const [data, { companies }] = await Promise.all([readHiring(), getCompanies()]);
  const profiles = new Map(companies.map(item => [item.userId, item]));
  const jobs = data.jobs.filter(job => !company || job.companyId === user.id).map(job => {
    const profile = profiles.get(job.companyId);
    return { ...job, companyName: profile?.companyName ?? "Company", logo: profile?.logo };
  });
  const listings = new Map(jobs.map(job => [job.id, job]));
  const candidates = company ? (await getCandidates()).candidates : [];
  const people = new Map(candidates.map(item => [item.userId, item]));
  const applications = data.applications.flatMap(item => {
    const job = listings.get(item.jobId);
    if (!job || (!company && item.candidateId !== user.id)) return [];
    return [{ ...item, job, candidate: people.get(item.candidateId) }];
  });
  return { user, jobs, applications };
}

// Serialize writes so two quick actions cannot overwrite each other's changes.
let pending = Promise.resolve();
function change(user: User, category: UserCategory, update: (data: HiringData) => void) {
  const operation = pending.then(async () => {
    await account(category, user.id);
    const data = await readHiring();
    update(data);
    await writeHiring(data);
  });
  pending = operation.catch(() => {});
  return operation;
}

export function postJob(user: User, fields: JobFields, id?: string) {
  return change(user, "company", data => {
    const job = {
      title: fields.title.trim(), location: fields.location.trim(), type: fields.type,
      salary: fields.salary.trim(), description: fields.description.trim(),
    };
    if (!job.title || !job.location || !job.description || !job.type) {
      throw new Error("Enter a job title, location, employment type and description.");
    }
    if (id) {
      const existing = data.jobs.find(item => item.id === id && item.companyId === user.id);
      if (!existing) throw new Error("Job unavailable.");
      Object.assign(existing, job);
    } else {
      data.jobs.unshift({
        ...job, id: "job_" + (data.jobs.length + 1), companyId: user.id,
        createdAt: new Date().toISOString(),
      });
    }
  });
}

export function applyToJob(user: User, jobId: string) {
  return change(user, "job_seeker", data => {
    if (!data.jobs.some(job => job.id === jobId)) throw new Error("Job unavailable.");
    if (data.applications.some(item => item.jobId === jobId && item.candidateId === user.id)) {
      throw new Error("You’ve already applied for this job.");
    }
    data.applications.unshift({
      id: "application_" + (data.applications.length + 1), jobId, candidateId: user.id,
      status: "Applied", appliedAt: new Date().toISOString(), notices: [],
    });
  });
}

export function respond(user: User, id: string, message: string, status?: Exclude<Status, "Applied">) {
  return change(user, "company", data => {
    const item = data.applications.find(application => application.id === id);
    if (!item || !data.jobs.some(job => job.id === item.jobId && job.companyId === user.id)) {
      throw new Error("Application unavailable.");
    }
    if (!message.trim()) throw new Error("Enter a message for the candidate.");
    if (status) item.status = status;
    item.notices.unshift({
      id: item.notices.length + 1, message: message.trim(), createdAt: new Date().toISOString(), read: false,
    });
  });
}

export function markRead(user: User, application: Application) {
  return change(user, "job_seeker", data => {
    const item = data.applications.find(entry => entry.id === application.id && entry.candidateId === user.id);
    if (!item) throw new Error("Application unavailable.");
    const shown = new Set(application.notices.map(notice => notice.id));
    for (const notice of item.notices) {
      if (shown.has(notice.id)) notice.read = true;
    }
  });
}
