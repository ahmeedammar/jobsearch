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
        "Full-stack platform aggregating listings from multiple public job APIs through a scheduled sync pipeline with deduplication and failure logging",
        "Built a weighted matching engine scoring every listing against role, tech and location preferences, surfaced in an analytics dashboard with charts",
        "AI-tailored LaTeX CV generator that rewrites the profile per job with strict no-fabrication rules and a keyword-matching fallback",
        "Secured with Supabase row-level security, server-side auth and Next.js App Router server actions; deployed on Vercel with automated push-to-production",
      ],
    },
    {
      name: "DevFlow — Kanban Project Tracker", period: "2025", url: "", tech: ["React", "Laravel", "MySQL", "REST APIs"],
      bullets: [
        "Drag-and-drop kanban board for engineering teams with WIP limits, activity timeline and per-board member roles",
        "REST API in Laravel with JWT authentication; optimistic UI updates keep reordering instant even on slow connections",
        "Consolidated notes, deadlines and status into a single board, replacing scattered task tools",
      ],
    },
    {
      name: "Personal Portfolio Website", period: "2025", url: "portfolio-ahmed-seven.vercel.app", tech: ["React", "JavaScript", "CSS"],
      bullets: ["Responsive developer portfolio with project showcase and contact flow, deployed on Vercel"],
    },
    {
      name: "ShopDesk — Inventory & Point-of-Sale System", period: "2024", url: "", tech: ["PHP", "Laravel", "MySQL", "Bootstrap", "jQuery"],
      bullets: [
        "POS and stock-management web app delivered for a local retail business in Sfax, replacing a manual spreadsheet workflow",
        "Barcode-friendly product entry, automatic stock deduction per sale, low-stock alerts and supplier purchase orders",
        "Role-based access (cashier/manager) with CSV sales exports; cut end-of-day reconciliation from ~45 minutes to under 10",
      ],
    },
    {
      name: "Ledgerly — Freelance Billing & Expense SaaS", period: "2023 – 2024", url: "", tech: ["PHP", "Laravel", "MySQL", "Bootstrap", "REST APIs"],
      bullets: [
        "Invoicing app for freelancers: recurring invoices, expense categorization, PDF generation and client payment-status tracking",
        "Automated reminders for overdue invoices using scheduled Laravel task queues and email",
        "Extended the billing concepts from the FinLogik Cost Center internship into a standalone multi-client product",
      ],
    },
  ],
};
