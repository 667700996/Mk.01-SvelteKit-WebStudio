const experimentModules = import.meta.glob<{ default: ExperimentContent }>("./experiments/*.json", {
  eager: true,
});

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
