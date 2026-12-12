import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./src/sanity/schemaTypes";

export default defineConfig({
  name: "holiday-planner",
  title: "Holiday Planner CMS",
  basePath: "/studio",

  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            // One fixed document: car rates, FAQs, Google rating.
            S.listItem()
              .title("Website content")
              .id("siteContent")
              .child(S.document().schemaType("siteContent").documentId("siteContent").title("Website content")),
            S.listItem()
              .title("Reviews")
              .child(S.documentTypeList("review").title("Reviews").defaultOrdering([{ field: "date", direction: "desc" }])),
            S.listItem()
              .title("Tour Packages")
              .child(S.documentTypeList("package").title("Tour Packages")),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    // "Website content" is a single document: don't offer "create new" for it.
    templates: (templates) => templates.filter((t) => t.schemaType !== "siteContent"),
  },
});
