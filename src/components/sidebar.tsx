"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, LayoutDashboard, LogOut, Settings2, SquarePlus, SquareKanban } from "lucide-react";
import { logout } from "@/app/actions";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/tracker", label: "Tracker", icon: SquareKanban },
  { href: "/preferences", label: "Preferences", icon: Settings2 },
];

const item = (active: boolean) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
    active ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
  }`;

export default function Sidebar() {
  const path = usePathname();
  if (path === "/login") return null;
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white/80 px-4 py-6 backdrop-blur lg:flex">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2.5 px-3">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <SquarePlus size={18} />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-slate-900">Jobboard</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={item(path.startsWith(href))}>
              <Icon size={17} /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-slate-200/80 bg-gradient-to-br from-indigo-50 to-sky-50 p-4">
          <p className="text-xs font-semibold text-slate-700">Tip of the day</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Hit Refresh on the Jobs page to pull new listings from Jobicy &amp; Remotive.</p>
        </div>
        <form action={logout} className="mt-4">
          <button className={item(false) + " w-full"}>
            <LogOut size={17} /> Sign out
          </button>
        </form>
      </aside>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur lg:hidden">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] ${path.startsWith(href) ? "text-indigo-600" : "text-slate-400"}`}>
            <Icon size={19} /> {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
