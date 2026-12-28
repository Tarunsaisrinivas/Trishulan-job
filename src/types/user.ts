export type UserCategory = "job_seeker" | "company";

export interface User {
  id: string;
  name: string;
  email: string;
  category: UserCategory;
  profileCompleted: boolean;
  createdAt: string;
}

export interface Candidate {
  userId: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
  createdAt: string;
  photo?: string | null;
  resume?: string | null;
  resumeName?: string | null;
}


export interface Company {
  userId: string;
  companyName: string;
  email: string;
  logo: string | null;
  website: string;
  industry?: string;
  location?: string;
  about?: string;
  createdAt: string;
}

export interface UsersData {
  users: User[];
}

export interface CandidatesData {
  candidates: Candidate[];
}

export interface CompaniesData {
  companies: Company[];
}
