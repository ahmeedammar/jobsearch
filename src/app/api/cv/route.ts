import { db } from "@/lib/supabase";
import { renderLatex } from "@/lib/cv/latex";
import { renderPdf } from "@/lib/cv/pdf";
import { tailor, type JobForCv } from "@/lib/cv/tailor";

export const maxDuration = 60;

export async function GET(req: Request) {
  const s = await db();
  const { data: { user } } = await s.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const id = url.searchParams.get("job");
  if (!id) return Response.json({ error: "Missing job" }, { status: 400 });
  const { data } = await s.from("jobs").select("*").eq("id", id).maybeSingle();
  if (!data) return Response.json({ error: "Job not found" }, { status: 404 });

  const job: JobForCv = {
    title: data.title, company: data.company, description: String(data.description ?? "").slice(0, 4000),
    technologies: data.technologies ?? [], seniority: data.seniority, employment_type: data.employment_type, location: data.location,
  };
  const { cv, mode } = await tailor(job);
  const slug = `${job.title}-${job.company}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

  if (url.searchParams.get("fmt") === "tex") {
    return new Response(renderLatex(cv), {
      headers: {
        "content-type": "application/x-tex; charset=utf-8",
        "content-disposition": `attachment; filename="cv-${slug}.tex"`,
        "x-cv-mode": mode,
      },
    });
  }

  const pdf = await renderPdf(cv);
  return new Response(new Blob([new Uint8Array(pdf)]), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="cv-${slug}.pdf"`,
      "x-cv-mode": mode,
    },
  });
}
