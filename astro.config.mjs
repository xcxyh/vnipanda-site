import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  site: "https://vnipanda.xyz",
  output: "static",
  trailingSlash: "ignore",
  integrations: [sitemap()],
  vite: { plugins: [tailwind()] },
  markdown: {
    shikiConfig: {
      langAlias: { JSON: "json", Java: "java", Plain: "plaintext" },
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
