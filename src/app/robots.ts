import type { MetadataRoute } from "next";

// Crawling stays allowed so chat apps can build link previews. Pages carry a "noindex"
// meta tag (layout.tsx) so this concept stays out of search results. If InteractUp
// adopts the site, remove robots.index=false in layout.tsx.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
