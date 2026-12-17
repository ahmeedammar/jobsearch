export interface CvExperience { role: string; company: string; period: string; bullets: string[] }
export interface CvProject { name: string; period: string; url?: string; tech: string[]; bullets: string[] }
export interface Cv {
  name: string; location: string; phone: string; email: string; site: string; linkedin: string;
  summary: string;
  experience: CvExperience[];
  education: { degree: string; school: string; period: string }[];
  skills: { languages: string[]; frameworks: string[]; databases: string[]; tools: string[] };
  languages: string;
  projects: CvProject[];
}

export const baseCv: Cv = {
  name: "Ahmed Ammar",
  location: "Sfax, Tunisia",
  phone: "+216 21 868 557",
  email: "ahmeed.ammar123@gmail.com",
  site: "portfolio-ahmed-seven.vercel.app",
  linkedin: "linkedin.com/in/ahmeedammar",
  summary:
    "Motivated Software Engineer skilled in PHP, Laravel, MySQL, JavaScript, React, Angular. Experienced in building scalable web apps, optimizing databases, and delivering user-centric solutions in agile teams. Passionate about clean code and efficient backend systems.",
  experience: [
    {
      role: "IT and Project Control Engineer", company: "ASF Consulting – Tunis, Tunisia", period: "Sept 2024 – Sept 2025",
      bullets: [
        "Developed and maintained PHP-based project management tools",
        "Optimized complex MySQL queries for better performance",
        "Collaborated on backend-frontend system integrations",
      ],
    },
    {
      role: "Software Engineer Intern", company: "FinLogik OffShore Solutions – Tunis, Tunisia", period: "Feb 2023 – Jun 2023",
      bullets: [
        "Built Cost Center Billing System with PHP/Laravel",
        "Created automated invoice & income/expense tracking modules",
      ],
    },
    {
      role: "Technician Intern", company: "NeoWeb – Tunis, Tunisia", period: "Jul 2022 – Sept 2022",
      bullets: [
        "Developed transaction tracking web app (PHP, JS, Bootstrap)",
        "Implemented responsive design across devices",
      ],
    },
    {
      role: "Software Engineer Intern", company: "Freedom Of Dev Services – Sfax, Tunisia", period: "Feb 2022 – Apr 2022",
      bullets: [
        "Created student progress tracking system (PHP + MySQL)",
        "Built data management and reporting features",
      ],
    },
    {
      role: "Worker Intern", company: "NeoWeb – Tunis, Tunisia", period: "Jul 2021 – Aug 2021",
      bullets: [
        "Enhanced CRM system with new features (PHP + jQuery)",
        "Improved UI and usability",
      ],
    },
  ],
  education: [
    { degree: "Software Engineering", school: "International Institute of Technology (IIT) – Sfax, Tunisia", period: "2020 – 2023" },
    { degree: "Preparatory Cycle – Mathematics and Physics", school: "Preparatory Institute for Engineering Studies – Sfax, Tunisia", period: "2018 – 2020" },
    { degree: "Tunisian Baccalaureate – Mathematics", school: "15 November 1955 High School – Sfax, Tunisia", period: "2018" },
  ],
  skills: {
    languages: ["PHP", "JavaScript", "TypeScript", "HTML", "CSS", "SQL"],
    frameworks: ["Laravel", "React", "Angular", "Next.js", "Bootstrap", "jQuery"],
    databases: ["MySQL", "PostgreSQL", "SQL Server"],
    tools: ["Git", "REST APIs", "Agile/Scrum", "Linux", "Docker", "Supabase"],
  },
  languages: "English (Proficient) \\cdot French (Fluent) \\cdot Arabic (Native)",
  projects: [
    {
      name: "Jobboard — Remote Job Discovery Platform", period: "2026", url: "", tech: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "REST APIs"],
      bullets: [
        "Full-stack personal platform aggregating job listings from multiple public APIs with a scheduled sync pipeline and deduplication",
        "Weighted matching engine scoring listings against user preferences; analytics dashboard with charts",
        "Secured with row-level security, server-side auth and server actions (Next.js App Router)",
      ],
    },
    {
      name: "Personal Portfolio Website", period: "2025", url: "portfolio-ahmed-seven.vercel.app", tech: ["React", "JavaScript", "CSS"],
      bullets: ["Responsive developer portfolio deployed on Vercel"],
    },
  ],
};
