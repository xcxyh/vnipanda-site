import type { APIRoute } from "astro";
import { postsByDate } from "../data/blog";
import { llmsIndex } from "../data/llms";

export const GET: APIRoute = async () =>
  new Response(llmsIndex(await postsByDate()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
