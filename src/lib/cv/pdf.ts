import PDFDocument from "pdfkit";
import * as pdfkit from "pdfkit";
import Helvetica from "pdfkit/standard-fonts/Helvetica";
import HelveticaBold from "pdfkit/standard-fonts/HelveticaBold";
import HelveticaOblique from "pdfkit/standard-fonts/HelveticaOblique";
import type { Cv } from "./base";

const BLUE = "#003366";

// Vercel's file tracing does not keep pdfkit's lazy font requires resolvable;
// registering the metrics inline makes rendering work in bundled/serverless runtimes.
const registerStdFonts = (pdfkit as unknown as { registerStdFonts: (...f: Array<Record<string, unknown>>) => void }).registerStdFonts;
let fontsReady = false;
function ensureFonts() {
  if (fontsReady) return;
  registerStdFonts(Helvetica, HelveticaBold, HelveticaOblique);
  fontsReady = true;
}

export function renderPdf(cv: Cv): Promise<Buffer> {
  ensureFonts();
  const doc = new PDFDocument({ size: "A4", margin: 44, bufferPages: true });
  const chunks: Buffer[] = [];
  doc.on("data", (c) => chunks.push(c));
  const done = new Promise<Buffer>((res) => doc.on("end", () => res(Buffer.concat(chunks))));

  const L = doc.page.margins.left;
  const W = doc.page.width - L - doc.page.margins.right;
  const bottom = doc.page.height - doc.page.margins.bottom;

  const ensure = (h: number) => { if (doc.y + h > bottom) doc.addPage(); };

  const heading = (title: string) => {
    ensure(48);
    doc.moveDown(0.8);
    doc.font("Helvetica-Bold").fontSize(11).fillColor(BLUE).text(title.toUpperCase(), L, doc.y, { width: W });
    doc.moveTo(L, doc.y + 1).lineTo(L + W, doc.y + 1).lineWidth(0.7).strokeColor(BLUE).stroke();
    doc.moveDown(0.5);
    doc.fillColor("#1e293b");
  };

  const entryLine = (bold: string, right: string, sub?: string) => {
    ensure(26 + (sub ? 12 : 0));
    const y = doc.y;
    doc.font("Helvetica-Bold").fontSize(10).text(bold, L, y, { width: W * 0.72, lineBreak: false });
    doc.font("Helvetica").fontSize(9).fillColor("#475569").text(right, L + W * 0.72, y, { width: W * 0.28, align: "right", lineBreak: false });
    doc.y = y + 13;
    if (sub) {
      doc.font("Helvetica-Oblique").fontSize(9).fillColor("#475569").text(sub, L, doc.y, { width: W, lineBreak: false });
      doc.y += 12;
    }
    doc.fillColor("#1e293b");
  };

  const bullets = (items: string[]) => {
    doc.font("Helvetica").fontSize(9.2);
    for (const b of items) {
      const h = doc.heightOfString(b, { width: W - 13, lineGap: 0.8 });
      ensure(h + 4);
      const y0 = doc.y;
      doc.text("•", L + 2, y0, { width: 10, lineBreak: false });
      doc.text(b, L + 13, y0, { width: W - 13, lineGap: 0.8 });
      doc.y += 1.5;
    }
  };

  // ── HEADER ──
  doc.font("Helvetica-Bold").fontSize(24).fillColor(BLUE).text(cv.name, L, 44, { width: W });
  doc.moveDown(0.25);
  doc.font("Helvetica").fontSize(9).fillColor("#334155").text(
    [cv.location, cv.phone, cv.email].join("  |  "), L, doc.y, { width: W });

  const links: string[] = [];
  if (cv.site) links.push(cv.site);
  if (cv.linkedin) links.push(cv.linkedin);
  if (links.length) {
    const sep = "  |  ";
    const y = doc.y + 2;
    let x = L;
    doc.font("Helvetica").fontSize(9).fillColor("#0058b8");
    for (const s of links) {
      doc.text(s, x, y, { link: `https://${s}`, underline: true, lineBreak: false });
      x += doc.widthOfString(s);
      if (s !== links[links.length - 1]) {
        doc.fillColor("#334155").text(sep, x, y, { lineBreak: false }).fillColor("#0058b8");
        x += doc.widthOfString(sep);
      }
    }
    doc.y = y + 12;
    doc.fillColor("#1e293b");
  }
  doc.moveTo(L, doc.y + 4).lineTo(L + W, doc.y + 4).lineWidth(1).strokeColor(BLUE).stroke();
  doc.y += 10;
  doc.fillColor("#1e293b");

  heading("Profile");
  doc.font("Helvetica").fontSize(9.4).text(cv.summary, L, doc.y, { width: W, lineGap: 1 });

  heading("Experience");
  for (const e of cv.experience) {
    entryLine(e.role, e.period, e.company);
    bullets(e.bullets);
    doc.moveDown(0.25);
  }

  heading("Projects");
  for (const p of cv.projects) {
    entryLine(p.name, p.period, `Tech: ${p.tech.join(", ")}`);
    bullets(p.bullets);
    doc.moveDown(0.25);
  }

  heading("Education");
  for (const e of cv.education) {
    entryLine(e.degree, e.period, e.school);
    doc.moveDown(0.2);
  }

  heading("Skills");
  for (const [label, list] of [["Languages", cv.skills.languages], ["Frameworks", cv.skills.frameworks], ["Databases", cv.skills.databases], ["Tools", cv.skills.tools]] as [string, string[]][]) {
    ensure(14);
    const y = doc.y;
    doc.font("Helvetica-Bold").fontSize(9.2).text(`${label}:`, L, y, { width: 78, lineBreak: false });
    doc.font("Helvetica").fontSize(9.2).text(list.join(", "), L + 78, y, { width: W - 78, lineBreak: false });
    doc.y = y + 14;
  }

  heading("Languages");
  doc.font("Helvetica").fontSize(9.2).text(cv.languages.replace(/\\cdot/g, "·"), L, doc.y, { width: W });

  // footer page numbers
  const range = doc.bufferedPageRange();
  if (range.count > 1) {
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      doc.page.margins.bottom = 0;
      doc.font("Helvetica").fontSize(7.5).fillColor("#94a3b8")
        .text(`${cv.name} — ${i + 1} / ${range.count}`, L, doc.page.height - 34, { width: W, align: "center" });
    }
  }

  doc.flushPages();
  doc.end();
  return done;
}
