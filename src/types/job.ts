export type RemoteType = "remote" | "hybrid" | "onsite";

export interface NormalizedJob {
  externalId: string;
  source: string;
  title: string;
  company: string;
  description: string;
  location: string | null;
  country: string | null;
  remoteType: RemoteType | null;
  isWorldwide: boolean | null; // null: the provider did not say
  eligibleRegions: string[];
  employmentType: string | null;
  seniority: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryPeriod: "hour" | "day" | "month" | "year" | null;
  currency: string | null;
  technologies: string[];
  publishedAt: string | null;
  originalUrl: string;
}
