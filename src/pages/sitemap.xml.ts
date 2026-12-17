/* Every page in src/pages, on the production domain. New pages are picked up on their own;
   robots.txt only points here once the site is live (see robots.txt.ts). */
import { absolute } from "@/lib/url";

const pages = Object.keys(import.meta.glob("./**/*.astro"))
  .map((file) => file.replace(/^\.\//, "").replace(/(^|\/)index\.astro$/, "$1").replace(/\.astro$/, "/"))
  .filter((path) => path !== "404/")
  .sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b))
  // The Salon (salon/docs, copied into the build as /salon/) is plain HTML, not Astro pages
  .concat(["salon/", "salon/configure.html", "salon/luxury-homes.html", "salon/hospitality.html", "salon/terms.html", "salon/privacy.html"]);

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      pages.map((path) => `  <url><loc>${absolute(path)}</loc></url>`).join("\n") +
      `\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
