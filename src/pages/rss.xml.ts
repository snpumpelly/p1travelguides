import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { siteName, tagline } from "../../site.config.mjs";

export const GET: APIRoute = async (context) => {
  const articles = (await getCollection("articles")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: siteName,
    description: tagline,
    site: context.site ?? "https://p1travelguides.com",
    items: articles.map((article) => ({
      title: article.data.title,
      pubDate: article.data.pubDate,
      description: article.data.description,
      link: `/articles/${article.id}/`,
    })),
    customData: "<language>en-us</language>",
    trailingSlash: true,
  });
};
