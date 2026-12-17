import type { NormalizedJob } from "@/types/job";

export interface ProviderOptions {
  keyword?: string;
  signal?: AbortSignal;
}

export interface JobProvider {
  name: string;
  /** Minimum time between syncs, set from the provider's terms. */
  minIntervalMinutes: number;
  fetchJobs(options: ProviderOptions): Promise<NormalizedJob[]>;
}
