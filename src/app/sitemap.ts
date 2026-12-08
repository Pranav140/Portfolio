import type { MetadataRoute } from "next";

/**
 * sitemap.ts — Next.js file-convention sitemap.
 * Point SITE_URL at your production domain before deploying.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://mission-control.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
