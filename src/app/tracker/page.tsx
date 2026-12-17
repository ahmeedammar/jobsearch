import Link from "next/link";
import { CalendarClock, SquareKanban } from "lucide-react";
import { Badge, PageHeader, Empty, ghostStyle } from "@/components/ui";
import { STATUS_COLORS, STATUSES } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { db } from "@/lib/supabase";
import type { AppRow } from "@/lib/rows";

export default async function Tracker() {
  const s = await db();
  const { data } = await s.from("applications")
    .select("id,job_id,status,notes,applied_at,interview_date,updated_at,jobs(title, company)")
    .order("updated_at", { ascending: false });
  const apps = (data ?? []) as unknown as AppRow[];
  if (!apps.length) {
    return (
      <>
        <PageHeader title="Tracker" />
        <Empty title="Nothing tracked yet" body="Open a job and save it — it will show up here." cta={{ href: "/jobs", label: "Browse jobs" }} />
      </>
    );
  }
  return (
    <>
      <PageHeader title="Application tracker" sub={`${apps.length} tracked · auto-updated timeline on each status change`}>
        <Link href="/jobs" className={ghostStyle}><SquareKanban size={15} /> Add more</Link>
      </PageHeader>
      <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-4">
        {STATUSES.map((status) => {
          const rows = apps.filter((a) => a.status === status);
          return (
            <section key={status} className="w-[290px] shrink-0 snap-start rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3">
              <header className="mb-3 flex items-center gap-2 px-1">
                <span className="size-2.5 rounded-full" style={{ background: STATUS_COLORS[status] }} />
                <h2 className="text-sm font-bold capitalize text-slate-700">{status}</h2>
                <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500 ring-1 ring-inset ring-slate-200">{rows.length}</span>
              </header>
              <div className="space-y-2.5">
                {rows.map((a) => (
                  <Link key={a.id} href={`/jobs/${a.job_id}`}
                    className="block rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:-translate-y-px hover:border-indigo-300 hover:shadow-md">
                    <p className="line-clamp-2 text-sm font-semibold text-slate-800">{a.jobs?.title ?? "Job"}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{a.jobs?.company}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {a.interview_date && <Badge tone="amber"><CalendarClock size={11} className="mr-1" />{new Date(a.interview_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</Badge>}
                      {a.notes && <Badge tone="sky">notes</Badge>}
                      <span className="ml-auto text-[11px] text-slate-400">{timeAgo(a.updated_at)}</span>
                    </div>
                  </Link>
                ))}
                {!rows.length && <p className="px-1 py-6 text-center text-xs text-slate-400">empty</p>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
