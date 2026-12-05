import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  site: "https://vnipanda.xyz",
  output: "static",
  trailingSlash: "ignore",
  integrations: [
    sitemap({
      filter(url) {
        const path = new URL(url).pathname.replace(/\/$/, "");
        return !["/404", "/404.html", "/play/quan-jiao-jin-qu", "/play/quan-ji-shang-qu", "/play/quan-chuan-qi-lai", "/works/cream", "/works/phonecase"]
          .some((excluded) => path === excluded || path.startsWith(excluded + "/"));
      },
    }),
  ],
  vite: { plugins: [tailwind()] },
  markdown: {
    shikiConfig: {
      langAlias: { JSON: "json", Java: "java", Plain: "plaintext" },
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
