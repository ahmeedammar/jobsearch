import { expect, test } from "vitest";
import { keywordTailor, matchedKeywords } from "../src/lib/cv/tailor";
import { renderLatex } from "../src/lib/cv/latex";
import { renderPdf } from "../src/lib/cv/pdf";

const job = {
  title: "Senior Laravel Developer", company: "Acme", seniority: "senior", employment_type: "full-time", location: null,
  technologies: ["php", "laravel"], description: "Build APIs with PHP and Laravel, MySQL databases, React dashboards.",
};

test("extracts keywords overlapping the candidate stack", () => {
  const kw = matchedKeywords(job);
  expect(kw).toEqual(expect.arrayContaining(["Php", "Laravel", "Mysql", "React"]));
});

test("tailored CV keeps all sections and renders valid latex", () => {
  const { cv } = keywordTailor(job);
  expect(cv.summary).toContain("Laravel");
  expect(cv.skills.frameworks[0]).toBe("Laravel");
  const tex = renderLatex(cv);
  expect(tex).toContain("\\section{PROJECTS}");
  expect(tex).toContain("\\begin{document}");
  expect(tex).toContain("\\end{document}");
});

test("tailored CV renders a valid PDF", async () => {
  const { cv } = keywordTailor(job);
  const pdf = await renderPdf(cv);
  const head = Buffer.from(pdf.slice(0, 5)).toString("ascii");
  expect(head).toBe("%PDF-");
  expect(pdf.length).toBeGreaterThan(2000);
}, 20000);
