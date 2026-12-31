import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://srthermalsolution.com" }, { url: "https://srthermalsolution.com/news" }];
}
