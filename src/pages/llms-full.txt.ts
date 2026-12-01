import type { APIRoute } from "astro";
import { postsByDate } from "../data/blog";
import { llmsFull } from "../data/llms";

export const GET: APIRoute = async () =>
  new Response(llmsFull(await postsByDate()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
