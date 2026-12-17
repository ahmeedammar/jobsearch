"use client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { STATUS_COLORS, type AppStatus } from "@/lib/constants";

const tooltipStyle = {
  contentStyle: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12, color: "#334155", boxShadow: "0 8px 24px -12px rgba(15,23,42,0.25)" },
  itemStyle: { color: "#334155" }, labelStyle: { color: "#64748b" }, cursor: { fill: "rgba(99,102,241,0.06)" },
};
const axis = { fill: "#94a3b8", fontSize: 11 };

export function NewJobsArea({ data }: { data: { day: string; jobs: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="jobsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip {...tooltipStyle} />
        <Area type="monotone" dataKey="jobs" stroke="#6366f1" strokeWidth={2.5} fill="url(#jobsFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PipelineDonut({ data }: { data: { status: AppStatus; count: number }[] }) {
  const total = data.reduce((n, d) => n + d.count, 0);
  return (
    <div className="flex items-center gap-6">
      <div className="relative size-[168px] shrink-0">
        <svg viewBox="0 0 168 168" className="absolute inset-0 -rotate-90">
          {(() => {
            let acc = 0;
            const C = 2 * Math.PI * 62;
            return data.filter((d) => d.count).map((d) => {
              const frac = d.count / total;
              const el = <circle key={d.status} cx={84} cy={84} r={62} fill="none" stroke={STATUS_COLORS[d.status]}
                strokeWidth={18} strokeDasharray={`${frac * C} ${C}`} strokeDashoffset={-acc * C} strokeLinecap="butt" />;
              acc += frac;
              return el;
            });
          })()}
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900">{total}</p>
            <p className="text-[11px] text-slate-400">tracked</p>
          </div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-2 text-[13px]">
            <span className="size-2.5 rounded-full" style={{ background: STATUS_COLORS[d.status] }} />
            <span className="capitalize text-slate-600">{d.status}</span>
            <span className="ml-auto font-semibold text-slate-500">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TechBars({ data }: { data: { tech: string; jobs: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="tech" width={86} tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} axisLine={false} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="jobs" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MatchHistogram({ data }: { data: { bucket: string; jobs: number; color: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="bucket" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="jobs" radius={[6, 6, 0, 0]} barSize={44}>
          {data.map((d) => <Cell key={d.bucket} fill={d.color} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
