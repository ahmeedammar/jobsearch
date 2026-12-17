import type { Cv } from "./base";

const esc = (s: string) => s.replace(/&/g, "\\&").replace(/%/g, "\\%").replace(/#/g, "\\#").replace(/_/g, "\\_");

export function renderLatex(cv: Cv): string {
  const exp = cv.experience
    .map(
      (e) => `\\textbf{${esc(e.role)}} \\hfill ${e.period} \\\\
\\small ${esc(e.company)}
\\begin{itemize}
${e.bullets.map((b) => `\\item ${esc(b)}`).join("\n")}
\\end{itemize}`,
    )
    .join("\n\n");

  const proj = cv.projects
    .map(
      (p) => `\\textbf{${esc(p.name)}} \\hfill ${p.period}${p.url ? ` \\ $|$ \\ \\url{${p.url}}` : ""} \\\\
\\small \\textit{${p.tech.map(esc).join(", ")}}
\\begin{itemize}
${p.bullets.map((b) => `\\item ${esc(b)}`).join("\n")}
\\end{itemize}`,
    )
    .join("\n\n");

  const edu = cv.education
    .map((e) => `\\textbf{${esc(e.degree)}} \\hfill ${e.period} \\\\\n\\small ${esc(e.school)}`)
    .join("\n\n");

  const s = cv.skills;
  return `\\documentclass[a4paper,11pt]{article}
\\usepackage[left=1.4cm,right=1.4cm,top=1.1cm,bottom=1.1cm]{geometry}
\\usepackage{enumitem}
\\usepackage{xcolor}
\\usepackage{hyperref}
\\usepackage{sectsty}
\\usepackage{helvet}
\\renewcommand{\\familydefault}{\\sfdefault}
\\usepackage{graphicx}
\\usepackage{adjustbox}

\\pagestyle{empty}

\\setlength{\\parskip}{2pt}
\\setlength{\\parindent}{0pt}
\\setlist[itemize]{leftmargin=*, label={\\textbullet}, topsep=1pt, itemsep=0.5pt, parsep=0.5pt}

\\definecolor{headingblue}{RGB}{0,51,102}
\\sectionfont{\\normalsize\\color{headingblue}\\bfseries}
\\subsectionfont{\\small\\bfseries}

\\hypersetup{colorlinks=true, urlcolor=headingblue, linkcolor=headingblue}

\\begin{document}

% ── HEADER ──
\\begin{minipage}[t]{0.73\\textwidth}
    \\vspace{-0.6cm}
    {\\huge\\bfseries ${cv.name}}\\\\[3pt]
    \\small
    ${cv.location} \\ $|$ \\ ${cv.phone} \\ $|$ \\
    \\href{mailto:${cv.email}}{${cv.email}}\\\\[1pt]
    \\href{https://${cv.site}/}{${cv.site}} \\ $|$ \\
    \\href{https://${cv.linkedin}}{${cv.linkedin}}
\\end{minipage}%
\\begin{minipage}[t]{0.25\\textwidth}
    \\raggedleft
    \\vspace{-1.0cm}
    % Uncomment when compiling with your photo file in the same folder:
    % \\adjustbox{valign=t}{\\includegraphics[width=2.9cm,height=2.9cm,keepaspectratio]{Ahmed.png}}
\\end{minipage}

\\vspace{0.4cm}

\\section{PROFILE}
\\small ${esc(cv.summary)}

\\vspace{0.2cm}

\\section{EXPERIENCE}

${exp}

\\vspace{0.1cm}

\\section{PROJECTS}

${proj}

\\vspace{0.1cm}

\\section{EDUCATION}

${edu}

\\vspace{0.1cm}

\\section{SKILLS}

\\small
\\textbf{Languages:} ${s.languages.map(esc).join(", ")} \\quad
\\textbf{Frameworks:} ${s.frameworks.map(esc).join(", ")} \\\\
\\textbf{Databases:} ${s.databases.map(esc).join(", ")} \\quad
\\textbf{Tools:} ${s.tools.map(esc).join(", ")}

\\vspace{0.1cm}

\\section{LANGUAGES}
\\small ${cv.languages}

\\end{document}
`;
}
