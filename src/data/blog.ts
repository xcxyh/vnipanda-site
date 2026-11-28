import { getCollection, type CollectionEntry } from "astro:content";
export type Post = CollectionEntry<"blog">;
export async function postsByDate() {
  return (await getCollection("blog")).sort(
    (a, b) => Date.parse(b.data.date) - Date.parse(a.data.date),
  );
}
export const postUrl = (post: Post) => "/" + post.data.legacyPath + "/";
export function reading(post: Post) {
  const words =
    (post.body ?? "").match(/\p{Script=Han}|[A-Za-z0-9]+/gu)?.length ?? 0;
  return { words, minutes: Math.max(1, Math.ceil(words / 350)) };
}
