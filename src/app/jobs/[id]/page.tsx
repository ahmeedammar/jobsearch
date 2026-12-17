import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Banknote, Building2, Download, ExternalLink, GraduationCap, HeartHandshake, Layers, MapPin, Sparkles, Star, Tag, Timer } from "lucide-react";
import { Badge, Card, ScoreRing, linkStyle } from "@/components/ui";
import { match } from "@/lib/match";
import { aiAvailable, matchedKeywords, type JobForCv } from "@/lib/cv/tailor";
import { initials, money, timeAgo } from "@/lib/format";
import { db } from "@/lib/supabase";
import { track } from "../../actions";
import type { AppRow, JobRow, PrefsRow } from "@/lib/rows";

const STATUS_OPTIONS = ["interested", "applied", "interview", "offer", "rejected", "archived"];

export default async function Job({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await db();
  const { data } = await s.from("jobs").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const job = data as unknown as JobRow;
  const [appR, prefsR] = await Promise.all([
    s.from("applications").select("*").eq("job_id", id).maybeSingle(),
    s.from("user_preferences").select("*").maybeSingle(),
  ]);
  const app = appR.data as AppRow | null;
  const m = match(job, prefsR.data as PrefsRow | null);
  const salary = money(job.salary_min, job.salary_max, job.currency, job.salary_period);

  const facts = [
    { icon: Building2, label: "Company", value: job.company },
    { icon: MapPin, label: "Location", value: job.location ?? (job.is_worldwide ? "Worldwide" : "Not stated") },
    job.employment_type && { icon: Layers, label: "Employment", value: job.employment_type },
    job.seniority && { icon: GraduationCap, label: "Seniority", value: job.seniority },
    salary && { icon: Banknote, label: "Salary", value: salary },
    { icon: Timer, label: "Posted", value: timeAgo(job.published_at) },
  ].filter(Boolean) as { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string }[];

  return (
    <>
      <Link href="/jobs" className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-indigo-300">
        <ArrowLeft size={15} /> Back to jobs
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <Card>
            <div className="flex items-start gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/25 to-violet-600/20 text-lg font-semibold text-indigo-300 ring-1 ring-inset ring-indigo-500/25">
                {initials(job.company)}
              </span>
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">{job.title}</h1>
                <p className="mt-1 text-sm text-slate-500">{job.company} · {job.location ?? (job.is_worldwide ? "Worldwide" : "location not stated")}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone="slate" >{job.source}</Badge>
                  {job.remote_type && <Badge tone="sky">{job.remote_type}</Badge>}
                  {job.status !== "active" && <Badge tone="amber">may have expired</Badge>}
                </div>
              </div>
              {m && <div className="ml-auto hidden sm:block"><ScoreRing score={m.score} size={56} /></div>}
            </div>

            {job.technologies.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
                <Tag size={14} className="mr-1 text-slate-500" />
                {job.technologies.map((t) => <Badge key={t} tone="indigo">{t}</Badge>)}
              </div>
            )}

            <a href={job.original_url} target="_blank" rel="noopener"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-opacity hover:opacity-90">
              Apply on {job.source} <ExternalLink size={15} />
            </a>
          </Card>

          <Card title="Description" className="mt-6">
            <div className="text max-h-[60vh] overflow-y-auto text-sm leading-relaxed text-slate-600">{job.description}</div>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card title="Track this job" subtitle={app ? "Update your progress" : undefined}>
            <form action={track} className="space-y-3">
              <input type="hidden" name="job" value={job.id} />
              <div className="grid grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((st) => (
                  <label key={st} className="cursor-pointer">
                    <input type="radio" name="status" value={st} defaultChecked={(app?.status ?? "interested") === st} className="peer sr-only" />
                    <span className="block rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center text-xs font-medium capitalize text-slate-500 transition-colors peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:text-indigo-700 peer-hover:border-indigo-300">
                      {st}
                    </span>
                  </label>
                ))}
              </div>
              <label className="block text-xs font-medium text-slate-500">
                Interview date
                <input type="date" name="interview" defaultValue={app?.interview_date?.slice(0, 10)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10" />
              </label>
              <label className="block text-xs font-medium text-slate-500">
                Notes
                <textarea name="notes" rows={4} placeholder="Recruiter name, links, reminders…" defaultValue={app?.notes ?? ""}
                  className="mt-1 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10" />
              </label>
              <button className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-colors hover:bg-indigo-500">
                {app ? "Update" : "Save job"}
              </button>
            </form>
            {app?.applied_at && <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><HeartHandshake size={13} /> Applied {timeAgo(app.applied_at)}</p>}
          </Card>

          <Card title="Tailored CV" subtitle={aiAvailable() ? "AI-rewritten for this listing · ready-to-send PDF" : "Keyword-optimized for this listing · ready-to-send PDF"} action={<Sparkles size={15} className="text-violet-500" />}>
            {(() => {
              const kw = matchedKeywords({ title: job.title, company: job.company, description: job.description, technologies: job.technologies, seniority: job.seniority, employment_type: job.employment_type, location: job.location } as JobForCv);
              return (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {kw.slice(0, 8).map((k) => <Badge key={k} tone="emerald">{k}</Badge>)}
                    {!kw.length && <p className="text-xs text-slate-500">No overlapping keywords detected — the CV will use your strongest profile.</p>}
                  </div>
                  <a href={`/api/cv?job=${job.id}`} download className={linkStyle + " mt-4 w-full justify-center"}>
                    <Download size={15} /> Download tailored CV (PDF)
                  </a>
                  <a href={`/api/cv?job=${job.id}&fmt=tex`} download className="mt-2 block text-center text-xs text-slate-400 hover:text-indigo-600">
                    or get the LaTeX source for Overleaf
                  </a>
                </>
              );
            })()}
          </Card>

          <Card title="Details">
            <dl className="space-y-3">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 text-sm">
                  <Icon size={15} className="shrink-0 text-slate-500" />
                  <dt className="w-24 shrink-0 text-slate-500">{label}</dt>
                  <dd className="min-w-0 flex-1 truncate text-right font-semibold text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {m && (
            <Card title="Match breakdown" subtitle={`Overall score ${m.score}%`} action={<Star size={15} className="text-amber-300" />}>
              <ul className="space-y-2 text-sm">
                {m.reasons.map((r) => {
                  const [name, pct] = r.split(": ");
                  const v = parseInt(pct) || 0;
                  return (
                    <li key={r}>
                      <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-600">{name}</span><span className="text-slate-400">{pct ?? r}</span></div>
                      {pct && <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${v}%` }} /></div>}
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
