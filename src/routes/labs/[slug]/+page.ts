import type { EntryGenerator, PageLoad } from "./$types";

import { browser } from "$app/environment";
import { error } from "@sveltejs/kit";

import { getExperiment } from "$content";
import { labExperiments } from "$modules/labs";
import { experiments } from "$lib/components/labs/registry";
import { buildSeo } from "$lib/utils/seo";

export const entries: EntryGenerator = () => labExperiments.map(({ slug }) => ({ slug }));

/**
 * The lab's own chunk, awaited here rather than in the page: the prerendered
 * HTML then holds the whole instrument, and nothing moves when its engine starts.
 */
const loadExperiment = async (slug: string) => {
  try {
    return (await experiments[slug]()).default;
  } catch (reason) {
    if (!browser) throw reason; // a lab that can't render must fail the build
    return null; // a lost connection: the page says so
  }
};

export const load: PageLoad = async ({ params }) => {
  const index = labExperiments.findIndex((item) => item.slug === params.slug);
  const experiment = labExperiments[index];
  const content = getExperiment(params.slug);

  if (!experiment || !content) {
    error(404, `Experiment ${params.slug} not found`);
  }

  const count = labExperiments.length;

  return {
    experiment,
    Experiment: await loadExperiment(experiment.slug),
    index,
    count,
    previous: labExperiments[(index - 1 + count) % count],
    next: labExperiments[(index + 1) % count],
    seo: buildSeo({
      title: `${experiment.title} — Labs`,
      description: experiment.summary,
      path: `/labs/${experiment.slug}`,
      type: "article",
      tags: experiment.tech,
    }),
  };
};
