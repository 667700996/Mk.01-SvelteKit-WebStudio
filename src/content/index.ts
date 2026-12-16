import type { WorkProject } from "$modules/work";

const projectModules = import.meta.glob<{ default: ProjectContent }>("./projects/*.json", {
  eager: true,
});
const experimentModules = import.meta.glob<{ default: ExperimentContent }>("./experiments/*.json", {
  eager: true,
});

export interface ProjectContent extends WorkProject {
  hero: {
    headline: string;
    subheadline: string;
    video?: string;
  };
  kpis?: { label: string; value: string; description?: string }[];
  outcomes: string[];
  services?: string[];
  chapters: {
    id: string;
    title: string;
    description: string;
  }[];
  timeline?: {
    title: string;
    timeframe?: string;
    summary: string;
    metric?: string;
  }[];
}

export function loadProject(slug: string): ProjectContent | null {
  const match = projectModules[`./projects/${slug}.json`];

  if (!match) {
    console.warn(`No project content found for ${slug}`);
    return null;
  }

  return match.default;
}

export interface ExperimentContent {
  slug: string;
  title: string;
  summary: string;
  tech: string[];
  status: "prototype" | "production" | "archived";
  links: {
    demo?: string;
    source?: string;
  };
}

export function getExperiment(slug: string): ExperimentContent | null {
  const entry = experimentModules[`./experiments/${slug}.json`];
  if (!entry) {
    console.warn(`No experiment content found for ${slug}`);
    return null;
  }
  return entry.default;
}
