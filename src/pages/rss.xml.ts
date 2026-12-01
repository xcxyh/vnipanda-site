import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { postsByDate, postUrl } from "../data/blog";
import { creator, site } from "../data/site";
export async function GET(context: APIContext) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: (await postsByDate()).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      link: postUrl(p),
      pubDate: new Date(p.data.date),
      author: `${creator.email} (${site.name})`,
      categories: [...new Set([p.data.category, ...p.data.tags])],
    })),
    customData: "<language>zh-CN</language>",
  });
}
