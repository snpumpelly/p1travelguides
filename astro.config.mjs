import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { base, siteUrl } from "./site.config.mjs";

// Static site. GitHub Pages is the primary host. netlify.toml is optional.
export default defineConfig({
  site: siteUrl,
  base,
  trailingSlash: "always",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/404"),
    }),
  ],
  build: {
    format: "directory",
  },
  compressHTML: true,
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
});
