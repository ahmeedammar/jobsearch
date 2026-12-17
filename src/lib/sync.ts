import { providers } from "./providers";
import { admin } from "./supabase";
import type { NormalizedJob } from "@/types/job";

export const canonical = (u: string) => { const x = new URL(u); x.hash = ""; x.search = ""; return x.toString().replace(/\/$/, ""); };
export const fingerprint = (j: Pick<NormalizedJob, "company" | "title" | "location">) =>
  [j.company, j.title, j.location ?? ""].map((s) => s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim()).join("|");

const row = (j: NormalizedJob) => ({
  source: j.source, external_id: j.externalId, title: j.title, company: j.company, description: j.description,
  location: j.location, country: j.country, remote_type: j.remoteType, is_worldwide: j.isWorldwide,
  eligible_regions: j.eligibleRegions, employment_type: j.employmentType, seniority: j.seniority,
  salary_min: j.salaryMin, salary_max: j.salaryMax, salary_period: j.salaryPeriod, currency: j.currency,
  technologies: j.technologies, published_at: j.publishedAt, original_url: j.originalUrl,
  canonical_url: canonical(j.originalUrl), fingerprint: fingerprint(j),
  last_seen_at: new Date().toISOString(), status: "active",
});

export async function sync() {
  const s = admin();
  for (const p of providers) {
    const since = new Date(Date.now() - p.minIntervalMinutes * 60000).toISOString();
    const recent = await s.from("provider_sync_logs").select("id").eq("provider", p.name)
      .in("status", ["running", "success", "error"]).gte("started_at", since).limit(1);
    if (recent.error) throw new Error(recent.error.message);
    if (recent.data.length) continue;
    const log = await s.from("provider_sync_logs").insert({ provider: p.name, status: "running" }).select("id").single();
    let fetched = 0, inserted = 0, updated = 0, failed = 0, message: string | null = null;
    try {
      const jobs = await p.fetchJobs({});
      fetched = jobs.length;
      for (const j of jobs) {
        const r = row(j);
        const known = await s.from("job_sources").select("job_id").eq("source", j.source).eq("external_id", j.externalId).maybeSingle();
        let id: string | undefined = known.data?.job_id;
        if (!id) {
          const byUrl = await s.from("jobs").select("id").eq("canonical_url", r.canonical_url).limit(1);
          const twin = byUrl.data?.length ? byUrl : await s.from("jobs").select("id").eq("fingerprint", r.fingerprint).neq("source", j.source).limit(1);
          id = twin.data?.[0]?.id;
        }
        if (id) {
          const own = await s.from("jobs").update(r).eq("id", id).eq("source", j.source).eq("external_id", j.externalId).select("id");
          if (!own.data?.length) await s.from("jobs").update({ last_seen_at: r.last_seen_at, status: "active" }).eq("id", id);
          updated++;
        } else {
          const added = await s.from("jobs").insert(r).select("id").single();
          if (added.error) { failed++; message = added.error.message; continue; }
          id = added.data.id; inserted++;
        }
        await s.from("job_sources").upsert({ source: j.source, external_id: j.externalId, job_id: id, url: j.originalUrl, last_seen_at: r.last_seen_at });
      }
    } catch (e) { message = e instanceof Error ? e.message : "Unknown error"; failed = -1; }
    await s.from("provider_sync_logs").update({ status: failed < 0 || (failed && !inserted && !updated) ? "error" : "success",
      jobs_fetched: fetched, jobs_inserted: inserted, jobs_updated: updated, error_message: message,
      completed_at: new Date().toISOString() }).eq("id", log.data?.id);
  }
  await s.from("jobs").update({ status: "expired" }).eq("status", "active")
    .lt("last_seen_at", new Date(Date.now() - 30 * 864e5).toISOString());
}
