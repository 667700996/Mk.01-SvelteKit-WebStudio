import mk01 from "$content/projects/mk-01.json";
import mk02 from "$content/projects/mk-02.json";
import mk03 from "$content/projects/mk-03.json";

/** One project of the Mk series. Every fact in it comes from the project's public README. */
export interface WorkProject {
  slug: string;
  title: string;
  name: string;
  summary: string;
  year: string;
  type: string;
  tags: string[];
  source: string;
  licence: string;
  premise: string;
  hero: { headline: string; subheadline: string };
  figures: { value: string; label: string }[];
  chapters: { id: string; title: string; description: string }[];
  system: string[];
  checks: string[];
}

export const projects: WorkProject[] = [mk01, mk02, mk03];
