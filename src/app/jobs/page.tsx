import Link from "next/link";
import { RefreshCw, Search, X } from "lucide-react";
import JobCard from "@/components/job-card";
import { PageHeader, Empty, ghostStyle, inputStyle, linkStyle } from "@/components/ui";
import { match } from "@/lib/match";
import { SOURCES } from "@/lib/constants";
import { db } from "@/lib/supabase";
import { refresh } from "../actions";
import type { JobRow, PrefsRow } from "@/lib/rows";

export const maxDuration = 300;
const PER_PAGE = 12;

export default async function Jobs({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const s = await db();
  let q = s.from("jobs").select("*", { count: "exact" }).eq("status", "active");
  if (p.q) q = q.textSearch("search", p.q, { type: "websearch", config: "english" });
  if (p.tech) q = q.contains("technologies", [p.tech.toLowerCase()]);
  if (p.location) q = q.ilike("location", `%${p.location}%`);
  if (p.worldwide) q = q.eq("is_worldwide", true);
  if (p.source) q = q.eq("source", p.source);
  if (Number(p.days)) q = q.gte("published_at", new Date(Date.now() - Number(p.days) * 864e5).toISOString());
  const [jobsR, prefsR, trackedR] = await Promise.all([
    q.order("published_at", { ascending: false, nullsFirst: false }).limit(500),
    s.from("user_preferences").select("*").maybeSingle(),
    s.from("applications").select("job_id"),
  ]);
  const jobs = (jobsR.data ?? []) as unknown as JobRow[];
  const prefs = prefsR.data as PrefsRow | null;
  const tracked = new Set((trackedR.data ?? []).map((a: { job_id: string }) => a.job_id));

  const scored = jobs.map((job) => ({ job, m: match(job, prefs) }));
  if (p.sort === "match") scored.sort((a, b) => (b.m?.score ?? -1) - (a.m?.score ?? -1));
  const total = scored.length;
  const page = Math.max(1, Math.floor(Number(p.page)) || 1);
  const slice = scored.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const active = Object.entries(p).filter(([k, v]) => v && !["page", "sort"].includes(k)).map(([k]) => k);
  const qs = (over: Record<string, string | undefined>) => {
    const merged: Record<string, string> = {};
    for (const [k, v] of Object.entries({ ...p, page: undefined, ...over })) if (v !== undefined) merged[k] = v;
    return "?" + new URLSearchParams(merged);
  };

  return (
    <>
      <PageHeader title="Jobs" sub={`${total} listing${total === 1 ? "" : "s"} found`}>
        <form action={refresh}>
          <button className={ghostStyle} title="Pull the latest listings from Jobicy and Remotive">
            <RefreshCw size={15} /> Refresh
          </button>
        </form>
      </PageHeader>

      <form className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-7">
        <label className="relative block xl:col-span-2">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input name="q" defaultValue={p.q} placeholder="Title, company, keyword…" className={inputStyle + " pl-9"} />
        </label>
        <input name="tech" defaultValue={p.tech} placeholder="Technology" className={inputStyle} />
        <input name="location" defaultValue={p.location} placeholder="Location" className={inputStyle} />
        <select name="source" defaultValue={p.source} className={inputStyle}>
          <option value="">All sources</option>{SOURCES.map((x) => <option key={x} value={x} className="capitalize">{x}</option>)}
        </select>
        <select name="days" defaultValue={p.days} className={inputStyle}>
          <option value="">Any date</option><option value="1">Past day</option><option value="7">Past week</option><option value="30">Past month</option>
        </select>
        <select name="sort" defaultValue={p.sort} className={inputStyle}>
          <option value="date">Newest first</option><option value="match">Best match</option>
        </select>
        <div className="flex items-center gap-2 sm:col-span-2 xl:col-span-7">
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <input type="checkbox" name="worldwide" defaultChecked={!!p.worldwide} className="size-4 accent-indigo-500" /> Worldwide only
          </label>
          <button className={linkStyle + " ml-auto"}><Search size={15} /> Search</button>
          {active.length > 0 && <Link href="/jobs" className={ghostStyle}><X size={14} /> Clear</Link>}
        </div>
      </form>

      {active.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {active.map((k) => (
            <Link key={k} href={qs({ [k]: undefined, page: "1" })} className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200 transition-colors hover:bg-rose-50 hover:text-rose-600 hover:ring-rose-200">
              {k}: {p[k] === "true" || k === "worldwide" ? "yes" : String(p[k])} ✕
            </Link>
          ))}
        </div>
      )}

      {jobsR.error ? (
        <div className="mt-6"><Empty title="Could not load jobs." body="Check that the database is reachable, then refresh." /></div>
      ) : !slice.length ? (
        <div className="mt-6"><Empty title="No jobs match these filters." body="Try widening the date range or clearing the keyword." cta={{ href: "/jobs", label: "Clear filters" }} /></div>
      ) : (
        <div className="mt-6 grid gap-3">
          {slice.map(({ job, m }) => <JobCard key={job.id} job={job} score={m?.score ?? null} tracked={tracked.has(job.id)} />)}
        </div>
      )}

      {total > PER_PAGE && (
        <div className="mt-8 flex items-center justify-between text-sm">
          <span className="text-slate-500">Page {page} of {Math.ceil(total / PER_PAGE)}</span>
          <div className="flex gap-2">
            {page > 1 && <Link href={qs({ page: String(page - 1) })} className={ghostStyle}>← Previous</Link>}
            {page * PER_PAGE < total && <Link href={qs({ page: String(page + 1) })} className={ghostStyle}>Next →</Link>}
          </div>
        </div>
      )}
    </>
  );
}
