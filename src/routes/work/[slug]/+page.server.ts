import type { EntryGenerator, PageServerLoad } from "./$types";

import { error } from "@sveltejs/kit";

import { projects } from "$modules/work";
import { buildSeo } from "$lib/utils/seo";

export const entries: EntryGenerator = () => projects.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
  const index = projects.findIndex((item) => item.slug === params.slug);
  const project = projects[index];
  if (!project) error(404, `Project not found: ${params.slug}`);

  const { slug, title, summary } = projects[(index + 1) % projects.length];

  return {
    project,
    index,
    next: { slug, title, summary },
    seo: buildSeo({
      title: `${project.title} ${project.name}`,
      description: project.summary,
      path: `/work/${project.slug}`,
      type: "article",
      tags: project.tags,
    }),
  };
};
