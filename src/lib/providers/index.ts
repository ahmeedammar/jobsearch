import { z } from "zod";
import type { NormalizedJob } from "@/types/job";
import type { JobProvider } from "./types";

const TECH = ["javascript","typescript","python","java","golang","rust","ruby","php","c#","c++","kotlin","swift","react","angular","vue","next.js","node.js","django","rails","spring","laravel",".net","aws","azure","gcp","docker","kubernetes","postgresql","mongodb","graphql"];

export const toText = (html: string) =>
  html.replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&")
    .replace(/\n\s*\n+/g, "\n\n").trim();

export const findTech = (text: string) => {
  const t = text.toLowerCase();
  return TECH.filter((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.+]/g, "\\$&")}($|[^a-z0-9+#])`).test(t));
};
const date = (s?: string | null) => (s && !Number.isNaN(Date.parse(s)) ? new Date(s).toISOString() : null);

async function getJobs(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { cache: "no-store", signal: signal ?? AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return z.object({ jobs: z.array(z.unknown()) }).parse(await res.json()).jobs;
}
function map<T>(rows: unknown[], schema: { safeParse(v: unknown): { success: boolean; data?: T } }, fn: (r: T) => NormalizedJob) {
  const out = rows.flatMap((r) => { const p = schema.safeParse(r); return p.success && p.data !== undefined ? [fn(p.data)] : []; });
  if (rows.length && !out.length) throw new Error("Response format changed: no valid rows");
  return out;
}
function job(source: string, id: string | number, title: string, company: string, html: string, url: string, geo?: string | null): NormalizedJob {
  const description = toText(html);
  const worldwide = geo ? /anywhere|worldwide/i.test(geo) : null;
  return {
    source, externalId: String(id), title: toText(title), company: toText(company), description, originalUrl: url,
    location: geo ?? null, country: null, remoteType: "remote", isWorldwide: worldwide,
    eligibleRegions: geo && !worldwide ? geo.split(",").map((s) => s.trim()) : [],
    employmentType: null, seniority: null, salaryMin: null, salaryMax: null, salaryPeriod: null, currency: null,
    technologies: findTech(`${title} ${description}`), publishedAt: null,
  };
}

const str = z.string().nullish();
const num = z.coerce.number().positive().nullable().catch(null);
const base = { id: z.union([z.string(), z.number()]), url: z.string().url().startsWith("https://") };

const jobicyRow = z.object({ ...base, jobTitle: z.string(), companyName: z.string(), jobDescription: z.string(),
  jobGeo: str, jobLevel: str, pubDate: str, jobType: z.union([z.string(), z.array(z.string())]).optional(),
  salaryMin: num, salaryMax: num, annualSalaryMin: num, annualSalaryMax: num, salaryCurrency: str, salaryPeriod: str });

const remotiveRow = z.object({ ...base, title: z.string(), company_name: z.string(), description: z.string(),
  candidate_required_location: str, job_type: str, publication_date: str });

export const providers: JobProvider[] = [
  { name: "jobicy", minIntervalMinutes: 360, fetchJobs: async ({ signal }) =>
    map(await getJobs("https://jobicy.com/api/v2/remote-jobs?count=100&industry=engineering", signal), jobicyRow, (r) => {
      const min = r.salaryMin ?? r.annualSalaryMin ?? null, max = r.salaryMax ?? r.annualSalaryMax ?? null;
      const period = { yearly: "year", monthly: "month", daily: "day", hourly: "hour" } as const;
      return { ...job("jobicy", r.id, r.jobTitle, r.companyName, r.jobDescription, r.url, r.jobGeo),
        seniority: r.jobLevel ?? null, employmentType: [r.jobType ?? []].flat().join(", ") || null,
        salaryMin: min ?? null, salaryMax: max ?? null, currency: r.salaryCurrency ?? null,
        salaryPeriod: period[r.salaryPeriod as keyof typeof period] ?? (r.annualSalaryMin ? "year" : null),
        publishedAt: date(r.pubDate) };
    }) },
  { name: "remotive", minIntervalMinutes: 360, fetchJobs: async ({ signal }) =>
    map(await getJobs("https://remotive.com/api/remote-jobs?category=software-dev", signal), remotiveRow, (r) => ({
      ...job("remotive", r.id, r.title, r.company_name, r.description, r.url, r.candidate_required_location),
      employmentType: r.job_type?.replace("_", "-") ?? null, publishedAt: date(r.publication_date),
    })) },
];
