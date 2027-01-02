import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { base, siteUrl } from "./site.config.mjs";
import { lastmodFor } from "./src/lib/lastmod.ts";

// Static site. GitHub Pages is the primary host. netlify.toml is optional.
export default defineConfig({
  site: siteUrl,
  base,
  trailingSlash: "always",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes("/404") &&
        !page.includes("/daytona-rolex-24") &&
        !page.includes("/guides/le-mans/") &&
        !page.includes("/guides/le-man/") &&
        !page.includes("/guide/") &&
        !page.includes("/guides/provence-riviera/") &&
        !page.includes("/guides/rolex-24-daytona/") &&
        !page.includes("/guides/maui-travel-guid/"),
      serialize(item) {
        const lastmod = lastmodFor(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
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
