/* Crawlers are allowed in both states. On the preview the pages carry a noindex tag, which a
   crawler has to be able to read, so nothing is disallowed and the sitemap is left out. On the
   production domain the sitemap is named. */
import { site } from "@/site.config";
import { absolute } from "@/lib/url";

export const GET = () =>
  new Response(`User-agent: *\nAllow: /\n` + (site.noindex ? "" : `\nSitemap: ${absolute("sitemap.xml")}\n`), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
