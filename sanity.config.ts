"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { schemaTypes } from "./src/sanity/schemaTypes";
import { SeedStagingBlogLayout } from "./src/sanity/seed/seed-staging-blog";
import { structure } from "./src/sanity/structure";
import { schemaTemplates } from "./src/sanity/templates";
import {
  SANITY_DATASETS,
  sanityDataset,
  sanityProjectId,
  type SanityDataset,
} from "./src/sanity/env";

const projectId = sanityProjectId ?? "missing-project-id";

function workspace(dataset: SanityDataset) {
  return {
    name: dataset,
    title: "RutaRent",
    subtitle: dataset,
    basePath: `/studio/${dataset}`,
    projectId,
    dataset,
    plugins: [
      structureTool({
        name: "blog",
        title: "Blog",
        structure,
        keepPanesOnCreate: true,
      }),
    ],
    studio: {
      components: {
        layout: SeedStagingBlogLayout,
      },
    },
    schema: { types: schemaTypes, templates: schemaTemplates },
  };
}

const datasets =
  sanityDataset === "production"
    ? (["production", "staging"] as const)
    : SANITY_DATASETS;

export default defineConfig(datasets.map(workspace));
