import type { Candidate, User } from "./user";

export interface JobFields {
  title: string;
  location: string;
  type: string;
  salary: string;
  description: string;
}

export interface Job extends JobFields {
  id: string;
  companyId: string;
  createdAt: string;
}

export type Status = "Applied" | "Shortlisted" | "Rejected";
export interface Notice {
  id: number;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  appliedAt: string;
  status: Status;
  notices: Notice[];
}

export interface HiringData {
  jobs: Job[];
  applications: Application[];
}

export type JobListing = Job & { companyName: string; logo?: string | null };
export type ApplicationView = Application & { job: JobListing; candidate?: Candidate };
export interface Workspace {
  user: User;
  jobs: JobListing[];
  applications: ApplicationView[];
}
