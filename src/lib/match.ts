export function match(job: any, p: any) {
  if (!p) return null;
  const has = (text: string, list: string[]) => list.some((x) => text.toLowerCase().includes(x.toLowerCase()));
  const parts: [string, number, number][] = [];
  const tech: string[] = p.preferred_technologies.map((t: string) => t.toLowerCase());
  if (tech.length) {
    const hit = job.technologies.filter((t: string) => tech.includes(t)).length;
    parts.push(["Technologies", 30, job.technologies.length ? hit / job.technologies.length : 0]);
  }
  if (p.preferred_titles.length) parts.push(["Title", 25, +has(job.title, p.preferred_titles)]);
  if (p.seniority) parts.push(["Seniority", 15, +has(`${job.seniority ?? ""} ${job.title}`, [p.seniority])]);
  let eligible: boolean | null = null;
  if (p.preferred_locations.length) {
    eligible = job.is_worldwide ? true : job.eligible_regions.length ? has(job.eligible_regions.join(" "), p.preferred_locations) : null;
    parts.push(["Location", 15, +(eligible === true)]);
  }
  if (p.employment_types.length) parts.push(["Employment type", 10, +has(job.employment_type ?? "", p.employment_types)]);
  if (p.minimum_salary) parts.push(["Salary", 5, +(job.salary_period === "year" && job.currency === p.currency && job.salary_max >= p.minimum_salary)]);
  const total = parts.reduce((n, x) => n + x[1], 0);
  if (!total) return null;
  const excluded = has(`${job.title} ${job.description}`, p.excluded_keywords);
  const score = excluded || eligible === false ? 0 : Math.round((100 * parts.reduce((n, x) => n + x[1] * x[2], 0)) / total);
  const reasons = parts.map(([name, , v]) => `${name}: ${Math.round(v * 100)}%`);
  if (excluded) reasons.unshift("Contains an excluded keyword");
  if (eligible === false) reasons.unshift("Your locations are not in the listed regions");
  return { score, reasons };
}
