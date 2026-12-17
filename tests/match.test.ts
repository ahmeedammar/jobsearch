import { expect, test } from "vitest";
import { match } from "../src/lib/match";

test("restricted region scores zero", () => {
  const prefs = { preferred_technologies: [], preferred_titles: ["engineer"], preferred_locations: ["Tunisia"], excluded_keywords: [], employment_types: [] };
  const job = { title: "Engineer", description: "", technologies: [], is_worldwide: false, eligible_regions: ["USA"] };
  expect(match(job, prefs)?.score).toBe(0);
});
