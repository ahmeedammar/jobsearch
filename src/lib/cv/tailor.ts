import { baseCv, type Cv } from "./base";

export interface JobForCv {
  title: string; company: string; description: string; technologies: string[];
  seniority: string | null; employment_type: string | null; location: string | null;
}

export interface Tailoring {
  cv: Cv;
  matched: string[];
  mode: "ai" | "keyword";
}

const KNOWN = ["php", "javascript", "typescript", "react", "angular", "laravel", "next.js", "node.js", "mysql", "postgresql", "sql server", "docker", "linux", "git", "rest", "graphql", "aws", "azure", "bootstrap", "jquery", "supabase", "css", "html", "python", "java"];

const display = (k: string) => {
  const map: Record<string, string> = { "next.js": "Next.js", "node.js": "Node.js", "rest": "REST APIs", "sql server": "SQL Server" };
  return map[k] ?? k.split(" ").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
};

export function matchedKeywords(job: JobForCv): string[] {
  const text = `${job.title} ${job.description}`.toLowerCase();
  const set = new Set<string>(job.technologies.map(display));
  for (const k of KNOWN) if (text.includes(k)) set.add(display(k));
  return [...set];
}

function moveFirst(list: string[], hits: Set<string>): string[] {
  const lower = (x: string) => x.toLowerCase();
  return [...list].sort((a, b) => Number(hits.has(lower(b))) - Number(hits.has(lower(a))));
}

export function keywordTailor(job: JobForCv): Tailoring {
  const matched = matchedKeywords(job);
  const hits = new Set(matched.map((m) => m.toLowerCase()));
  const cv: Cv = structuredClone(baseCv);

  cv.skills = {
    languages: moveFirst(cv.skills.languages, hits),
    frameworks: moveFirst(cv.skills.frameworks, hits),
    databases: moveFirst(cv.skills.databases, hits),
    tools: moveFirst(cv.skills.tools, hits),
  };

  const top0 = matched.filter((m) => Object.values(baseCv.skills).flat().some((x) => x.toLowerCase() === m.toLowerCase()));
  const top = (top0.length ? top0 : cv.skills.languages.slice(0, 3)).slice(0, 4).map(display);
  const focus = /backend|api|integrat/i.test(job.description) ? "scalable backend systems and API integrations"
    : /frontend|ui|interface/i.test(job.description) ? "responsive, user-centric frontends"
    : "full web application lifecycles";
  cv.summary =
    `Software Engineer with hands-on professional experience in ${top.join(", ")}, delivering ${focus}. ` +
    `Built and optimized production web applications in agile teams, with a strong record in clean code and database performance. ` +
    `Excited to contribute as ${job.title.replace(/^\w/, (c) => c.toUpperCase())} at ${job.company}.`;

  cv.projects.sort((a, b) => {
    const score = (t: string[]) => t.filter((x) => hits.has(x.toLowerCase())).length;
    return score(b.tech) - score(a.tech);
  });

  return { cv, matched, mode: "keyword" };
}

export const aiAvailable = () => !!(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);

const PROMPT = (job: JobForCv, cv: Cv) => `You are a senior resume writer. Tailor the candidate's CV to THIS job to maximize ATS keyword coverage and recruiter relevance.

RULES (strict):
- Never invent employers, dates, degrees, projects or technologies the candidate does not have.
- Never state a years-of-experience figure unless it is clearly supported by the CV timeline; prefer naming skills and impact over counting years.
- Rephrase only using the CV facts below; mirror the job's own vocabulary where truthful.
- Start every bullet with a strong action verb and lead with impact/numbers where the facts allow.
- Keep each experience entry to at most 3 bullets, most relevant first.
- From the candidate's PROJECT list, return only the 3-4 projects most relevant to this job, ordered most relevant first; rewrite their bullets to emphasize the matching tech and outcomes. Each entry's "index" MUST be the 0-based position of that project in the CANDIDATE CV projects array — never describe a different project's facts under another index.
- Keep the summary under 320 characters: position the candidate for THIS role, naming the job title, 3-4 matched technologies and one differentiating strength.
- Return ONLY valid JSON, no markdown fences.

JOB: ${JSON.stringify(job)}

CANDIDATE CV: ${JSON.stringify(cv)}`;

const SCHEMA_HINT = `{"summary": "string",
"skills": {"languages": ["..."], "frameworks": ["..."], "databases": ["..."], "tools": ["..."]},
"experience": [{"index": 0, "bullets": ["..."]}],
"projects": [{"index": 0, "bullets": ["..."]}]}`;

const GEMINI_MODELS = ["gemini-flash-latest", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"];

async function callGemini(job: JobForCv, cv: Cv): Promise<Record<string, any> | null> {
  const gemini = process.env.GEMINI_API_KEY;
  if (!gemini) return null;
  for (const model of GEMINI_MODELS) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${gemini}`,
        { method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(15000),
          body: JSON.stringify({ contents: [{ parts: [{ text: `${PROMPT(job, cv)}\n\nJSON SHAPE:\n${SCHEMA_HINT}` }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.4 } }) },
      );
      if (!r.ok) continue;
      const j = await r.json();
      const out = JSON.parse(j.candidates?.[0]?.content?.parts?.[0]?.text ?? "null");
      if (out) return out;
    } catch { /* next model */ }
  }
  return null;
}

async function callLLM(job: JobForCv, cv: Cv): Promise<Record<string, any> | null> {
  const fromGemini = await callGemini(job, cv);
  if (fromGemini) return fromGemini;
  const openai = process.env.OPENAI_API_KEY;
  if (!openai) return null;
  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions",
      { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${openai}` }, signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ model: "gpt-4o-mini", temperature: 0.4, response_format: { type: "json_object" },
          messages: [{ role: "user", content: `${PROMPT(job, cv)}\n\nJSON SHAPE:\n${SCHEMA_HINT}` }] }) },
    );
    if (!r.ok) return null;
    const j = await r.json();
    return JSON.parse(j.choices?.[0]?.message?.content ?? "null");
  } catch { return null; }
}

export async function tailor(job: JobForCv): Promise<Tailoring> {
  const fallback = keywordTailor(job);
  if (!aiAvailable()) return fallback;
  const out = await callLLM(job, structuredClone(baseCv));
  if (!out?.summary || !Array.isArray(out.experience)) return fallback;

  const cv: Cv = structuredClone(baseCv);
  cv.summary = String(out.summary).slice(0, 600);
  if (out.skills) for (const k of Object.keys(cv.skills) as (keyof Cv["skills"])[])
    if (Array.isArray(out.skills[k])) cv.skills[k] = out.skills[k].map(String).filter(Boolean);
  if (Array.isArray(out.experience))
    for (const e of out.experience)
      if (Number.isInteger(e.index) && cv.experience[e.index] && Array.isArray(e.bullets))
        cv.experience[e.index].bullets = e.bullets.map(String).filter(Boolean).slice(0, 4);
  if (Array.isArray(out.projects))
    cv.projects = out.projects
      .filter((p: any) => Number.isInteger(p.index) && cv.projects[p.index])
      .map((p: any) => ({ ...structuredClone(cv.projects[p.index]), ...(Array.isArray(p.bullets) && { bullets: p.bullets.map(String).filter(Boolean).slice(0, 4) }) }));
  if (!cv.projects.length) cv.projects = structuredClone(baseCv.projects);

  return { cv, matched: fallback.matched, mode: "ai" };
}
