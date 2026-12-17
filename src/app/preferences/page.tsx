import { LogOut, Save, Sparkles } from "lucide-react";
import { Card, PageHeader, ghostStyle, inputStyle } from "@/components/ui";
import { db } from "@/lib/supabase";
import { logout, savePrefs } from "../actions";
import type { PrefsRow } from "@/lib/rows";

const FIELDS: { key: keyof PrefsRow; label: string; hint: string; wide?: boolean }[] = [
  { key: "preferred_titles", label: "Job titles", hint: "Comma separated, e.g. backend engineer, devops", wide: true },
  { key: "preferred_technologies", label: "Technologies", hint: "What you want to work with", wide: true },
  { key: "preferred_locations", label: "Countries / regions", hint: "Where you are eligible to work", wide: true },
  { key: "employment_types", label: "Employment types", hint: "e.g. full-time, contract" },
  { key: "seniority", label: "Seniority", hint: "e.g. senior, staff, lead" },
  { key: "minimum_salary", label: "Minimum yearly salary", hint: "Numeric" },
  { key: "currency", label: "Currency", hint: "e.g. USD, EUR, CAD" },
  { key: "excluded_keywords", label: "Excluded keywords", hint: "Instant 0% — e.g. clearance, onsite", wide: true },
];

export default async function Preferences() {
  const s = await db();
  const { data } = await s.from("user_preferences").select("*").maybeSingle();
  const p = (data ?? {}) as Partial<PrefsRow> & Record<string, unknown>;
  return (
    <>
      <PageHeader title="Preferences" sub="These drive your match scores and the dashboard analytics" />
      <form action={savePrefs}>
        <Card>
          <div className="grid gap-5 sm:grid-cols-2">
            {FIELDS.map(({ key, label, hint, wide }) => (
              <label key={key} className={`block text-sm ${wide ? "sm:col-span-2" : ""}`}>
                <span className="font-medium text-slate-700">{label}</span>
                <input name={key} defaultValue={[p[key] ?? ""].flat().join(", ")} placeholder={hint} className={inputStyle + " mt-1.5"} />
                <span className="mt-1 block text-xs text-slate-500">{hint}</span>
              </label>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
            <p className="flex items-center gap-1.5 text-xs text-slate-500"><Sparkles size={13} className="text-indigo-400" /> Scores update on every job page</p>
            <button className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-colors hover:bg-indigo-500">
              <Save size={15} /> Save preferences
            </button>
          </div>
        </Card>
      </form>
      <form action={logout}>
        <button className={ghostStyle + " mt-6"}><LogOut size={15} /> Sign out</button>
      </form>
    </>
  );
}
