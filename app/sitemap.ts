import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://resumeai.com", lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
  ];
}
