import type { MetadataRoute } from "next";
import { designConcept } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Search engines must be able to open the pages to read "noindex", so nothing is blocked here.
  return { rules: { userAgent: "*", allow: "/" }, sitemap: designConcept ? undefined : "https://srthermalsolution.com/sitemap.xml" };
}
