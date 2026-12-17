import Link from "next/link";
import { CircleCheck, Globe } from "lucide-react";
import { Badge, ScoreRing } from "@/components/ui";
import { initials, money, timeAgo } from "@/lib/format";
import type { JobRow } from "@/lib/rows";

export default function JobCard({ job, score, tracked }: { job: JobRow; score: number | null; tracked?: boolean }) {
  const salary = money(job.salary_min, job.salary_max, job.currency, job.salary_period);
  return (
    <Link href={`/jobs/${job.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-px hover:border-indigo-300/70 hover:shadow-[0_4px_20px_-6px_rgba(79,70,229,0.25)]">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-sm font-bold text-indigo-700 ring-1 ring-inset ring-indigo-100">
        {initials(job.company)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-[15px] font-semibold text-slate-800 group-hover:text-indigo-700">{job.title}</h3>
          {tracked && <CircleCheck size={15} className="shrink-0 text-emerald-500" />}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-slate-500">
          {job.company} · {job.location ?? (job.is_worldwide ? "Worldwide" : "location not stated")}
          {salary && <span className="font-medium text-emerald-600"> · {salary}</span>}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge tone="slate">{job.source}</Badge>
          {job.remote_type === "remote" && <Badge tone="sky"><Globe size={11} className="mr-1" />Remote</Badge>}
          {job.seniority && <Badge tone="violet">{job.seniority}</Badge>}
          {job.technologies.slice(0, 3).map((t) => <Badge key={t} tone="indigo">{t}</Badge>)}
          {job.technologies.length > 3 && <span className="text-[11px] text-slate-400">+{job.technologies.length - 3}</span>}
        </div>
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
        {score !== null && <ScoreRing score={score} />}
        <span className="text-[11px] text-slate-400">{timeAgo(job.published_at)}</span>
      </div>
    </Link>
  );
}
