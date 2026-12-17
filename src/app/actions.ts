"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/supabase";
import { sync } from "@/lib/sync";

async function user() {
  const s = await db();
  const { data } = await s.auth.getUser();
  if (!data.user) redirect("/login");
  return { s, id: data.user.id };
}
export async function login(f: FormData) {
  const s = await db();
  const { error } = await s.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
  redirect(error ? "/login?failed=1" : "/dashboard");
}
export async function logout() { const { s } = await user(); await s.auth.signOut(); redirect("/login"); }
export async function refresh() { await user(); await sync(); revalidatePath("/jobs"); }

export async function track(f: FormData) {
  const { s, id } = await user();
  const v = z.object({ job: z.string().uuid(), status: z.enum(["interested","applied","interview","offer","rejected","archived"]),
    notes: z.string().max(5000).optional(), interview: z.string().optional() }).parse(Object.fromEntries(f));
  const old = await s.from("applications").select("applied_at").eq("job_id", v.job).maybeSingle();
  const { error } = await s.from("applications").upsert({
    user_id: id, job_id: v.job, status: v.status,
    applied_at: old.data?.applied_at ?? (v.status === "applied" ? new Date().toISOString() : null),
    ...(v.notes !== undefined && { notes: v.notes }),
    ...(v.interview !== undefined && { interview_date: v.interview || null }),
  }, { onConflict: "user_id,job_id" });
  if (error) throw new Error("Could not save");
  revalidatePath("/", "layout");
}
export async function savePrefs(f: FormData) {
  const { s, id } = await user();
  const text = (k: string) => String(f.get(k) ?? "").trim().slice(0, 500);
  const list = (k: string) => text(k).split(",").map((x) => x.trim()).filter(Boolean);
  const { error } = await s.from("user_preferences").upsert({
    user_id: id, preferred_titles: list("preferred_titles"), preferred_technologies: list("preferred_technologies"),
    preferred_locations: list("preferred_locations"), employment_types: list("employment_types"),
    excluded_keywords: list("excluded_keywords"), seniority: text("seniority") || null,
    minimum_salary: Number(text("minimum_salary")) || null, currency: text("currency").toUpperCase() || null,
  }, { onConflict: "user_id" });
  if (error) throw new Error("Could not save");
  redirect("/dashboard");
}
