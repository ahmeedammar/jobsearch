import Link from "next/link";
import { CalendarClock, RefreshCw, Star, Target, TrendingUp } from "lucide-react";
import { MatchHistogram, NewJobsArea, PipelineDonut, TechBars } from "@/components/charts";
import JobCard from "@/components/job-card";
import { Badge, Card, Empty, PageHeader, Stat, linkStyle } from "@/components/ui";
import { match } from "@/lib/match";
import { STATUSES, type AppStatus } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { db } from "@/lib/supabase";
import type { AppRow, JobRow, LogRow, PrefsRow } from "@/lib/rows";

export default async function Dashboard() {
  const s = await db();
  const [jobsR, appsR, prefsR, logsR] = await Promise.all([
    s.from("jobs").select("*").eq("status", "active").order("first_seen_at", { ascending: false }).limit(800),
    s.from("applications").select("id,job_id,status,notes,applied_at,interview_date,updated_at,jobs(title, company)"),
    s.from("user_preferences").select("*").maybeSingle(),
    s.from("provider_sync_logs").select("*").order("started_at", { ascending: false }).limit(2),
  ]);
  const jobs = (jobsR.data ?? []) as unknown as JobRow[];
  const apps = (appsR.data ?? []) as unknown as AppRow[];
  const prefs = prefsR.data as PrefsRow | null;
  const logs = (logsR.data ?? []) as LogRow[];

  const scored = jobs.map((j) => ({ job: j, m: match(j, prefs) }));
  const hasPrefs = !!prefs && !!(prefs.preferred_technologies.length || prefs.preferred_titles.length || prefs.preferred_locations.length);
  const week = Date.now() - 7 * 864e5;
  const newWeek = jobs.filter((j) => new Date(j.first_seen_at).getTime() >= week).length;
  const scoredJobs = scored.filter((x) => x.m).map((x) => ({ ...x, score: x.m!.score }));
  const avg = scoredJobs.length ? Math.round(scoredJobs.reduce((n, x) => n + x.score, 0) / scoredJobs.length) : 0;
  const strong = scoredJobs.filter((x) => x.score >= 70).length;

  const byStatus = STATUSES.map((status) => ({ status: status as AppStatus, count: apps.filter((a) => a.status === status).length }));
  const interviews = apps.filter((a) => a.status === "interview").length;
  const offers = apps.filter((a) => a.status === "offer").length;

  const days: { day: string; jobs: number }[] = [];
  for (let i = 20; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    const key = d.toISOString().slice(0, 10);
    days.push({ day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      jobs: jobs.filter((j) => j.first_seen_at.slice(0, 10) === key).length });
  }

  const techCount = new Map<string, number>();
  for (const j of jobs) for (const t of j.technologies) techCount.set(t, (techCount.get(t) ?? 0) + 1);
  const topTech = [...techCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tech, jobs]) => ({ tech, jobs }));

  const buckets = [
    { bucket: "0–39", min: 0, max: 39, color: "#475569" }, { bucket: "40–59", min: 40, max: 59, color: "#818cf8" },
    { bucket: "60–79", min: 60, max: 79, color: "#fbbf24" }, { bucket: "80–100", min: 80, max: 100, color: "#34d399" },
  ].map((b) => ({ bucket: b.bucket, color: b.color, jobs: scoredJobs.filter((x) => x.score >= b.min && x.score <= b.max).length }));

  const top = [...scoredJobs].sort((a, b) => b.score - a.score || (String(a.job.published_at ?? "") < String(b.job.published_at ?? "") ? 1 : -1)).slice(0, 5);
  const nextInterview = apps.filter((a) => a.interview_date && ["interview", "applied"].includes(a.status))
    .sort((a, b) => (a.interview_date! < b.interview_date! ? -1 : 1))[0];

  return (
    <>
      <PageHeader title="Dashboard" sub={`${jobs.length} active listings from ${logs.length ? [...new Set(logs.map((l) => l.provider))].join(" + ") : "two sources"}`}>
        <Link href="/jobs" className={linkStyle}><Target size={15} /> Browse jobs</Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Active jobs" value={jobs.length} hint={`${newWeek} new this week`} icon={TrendingUp} tone="indigo" />
        <Stat label="Avg match" value={hasPrefs ? `${avg}%` : "—"} hint={hasPrefs ? `${strong} strong (70%+)` : "set preferences to score"} icon={Star} tone="amber" />
        <Stat label="Applications" value={apps.length} hint={`${interviews} interviewing · ${offers} offer${offers === 1 ? "" : "s"}`} icon={CalendarClock} tone="emerald" />
        <Stat label="Sources" value={logs.length} hint={logs[0] ? `last sync ${timeAgo(logs[0].started_at)}` : "never synced"} icon={RefreshCw} tone="sky" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="New jobs per day" subtitle="Last 21 days, all sources" className="lg:col-span-2">
          <NewJobsArea data={days} />
        </Card>
        <Card title="Pipeline" subtitle={apps.length ? undefined : "Track jobs from their detail page"}>
          {apps.length ? <PipelineDonut data={byStatus} /> : (
            <div className="flex h-[168px] items-center justify-center text-center">
              <div><p className="text-sm text-slate-400">No applications yet</p>
                <Link href="/jobs" className="mt-2 inline-block text-xs text-indigo-400 hover:underline">Find your next role →</Link></div>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Top technologies" subtitle="Across active listings" className="lg:col-span-1">
          {topTech.length ? <TechBars data={topTech} /> : <p className="text-sm text-slate-500">No tagged technologies yet.</p>}
        </Card>
        <Card title="Match distribution" subtitle={hasPrefs ? "Active jobs scored against your preferences" : "Set preferences to enable"}>
          {hasPrefs ? <MatchHistogram data={buckets} /> : (
            <div className="flex h-[210px] flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-slate-400">Tell us what you're looking for.</p>
              <Link href="/preferences" className={linkStyle}>Set preferences</Link>
            </div>
          )}
        </Card>
        <div className="flex flex-col gap-6">
          <Card title="Sync status">
            <ul className="space-y-3">
              {logs.length ? logs.map((l) => (
                <li key={`${l.provider}-${l.started_at}`} className="flex items-center gap-3 text-sm">
                  <span className={`size-2 rounded-full ${l.status === "success" ? "bg-emerald-400" : l.status === "running" ? "bg-sky-400 animate-pulse" : "bg-rose-400"}`} />
                  <span className="font-medium capitalize text-slate-700">{l.provider}</span>
                  <span className="ml-auto text-xs text-slate-500">{timeAgo(l.started_at)}</span>
                  <Badge tone={l.status === "success" ? "emerald" : l.status === "running" ? "sky" : "rose"}>{l.status}</Badge>
                </li>
              )) : <li className="text-sm text-slate-500">Never synced — run it from the Jobs page.</li>}
            </ul>
          </Card>
          {nextInterview?.interview_date && (
            <Card title="Next interview">
              <p className="text-sm font-semibold text-slate-800">{nextInterview.jobs?.title ?? "Job"} · {nextInterview.jobs?.company}</p>
              <p className="mt-1 text-xs text-amber-300">{new Date(nextInterview.interview_date).toDateString()}</p>
            </Card>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Card title="Best matches right now" subtitle="Highest scores across active listings"
          action={<Link href="/jobs?sort=match" className="text-xs font-medium text-indigo-400 hover:underline">View all →</Link>}>
          {top.length ? <div className="grid gap-3">{top.map(({ job, score }) => <JobCard key={job.id} job={job} score={score} />)}</div>
            : <Empty title={hasPrefs ? "No scored jobs yet." : "Set your preferences to unlock matching."} cta={{ href: hasPrefs ? "/jobs" : "/preferences", label: hasPrefs ? "Browse jobs" : "Set preferences" }} />}
        </Card>
      </div>
    </>
  );
}
