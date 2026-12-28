import type { ApplicationView, JobListing } from "@/types/hiring";

function matches(query: string, fields: string[]) {
  const text = fields.join(" ").toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(term => text.includes(term));
}

export function matchesJob(job: JobListing, query: string) {
  return matches(query, [job.title, job.companyName, job.location, job.type]);
}

export function matchesApplication(item: ApplicationView, query: string, company: boolean) {
  const fields = [item.job.title, item.job.location, item.job.type, item.status];
  if (company) {
    if (item.candidate) {
      fields.push(item.candidate.name, item.candidate.email, ...item.candidate.skills);
    }
  } else {
    fields.push(item.job.companyName);
  }
  return matches(query, fields);
}
