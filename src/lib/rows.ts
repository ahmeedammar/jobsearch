export interface JobRow {
  id: string; source: string; title: string; company: string; description: string;
  location: string | null; country: string | null; remote_type: "remote" | "hybrid" | "onsite" | null;
  is_worldwide: boolean | null; eligible_regions: string[]; employment_type: string | null; seniority: string | null;
  salary_min: number | null; salary_max: number | null; salary_period: "hour" | "day" | "month" | "year" | null;
  currency: string | null; technologies: string[]; published_at: string | null; first_seen_at: string;
  original_url: string; canonical_url: string; fingerprint: string; status: string;
}

export interface PrefsRow {
  preferred_titles: string[]; preferred_technologies: string[]; preferred_locations: string[];
  employment_types: string[]; excluded_keywords: string[]; seniority: string | null;
  minimum_salary: number | null; currency: string | null;
}

export interface AppRow {
  id: string; job_id: string; status: string; notes: string | null;
  applied_at: string | null; interview_date: string | null; updated_at: string;
  jobs?: { title: string; company: string } | null;
}

export interface LogRow {
  provider: string; status: "running" | "success" | "error" | "skipped"; started_at: string;
  jobs_fetched: number; jobs_inserted: number; jobs_updated: number; error_message: string | null;
}
