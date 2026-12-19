import type { MetadataRoute } from "next";

import { getSiteBaseUrl } from "@/lib/seo/siteSeo";

// every page of the new design, written together with the pages in public/stage
import stageRoutes from "../../stage-routes.json";

const STATIC_PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/internships", changeFrequency: "weekly", priority: 0.9 },
  { path: "/domains", changeFrequency: "weekly", priority: 0.8 },
  { path: "/experience-centers", changeFrequency: "monthly", priority: 0.8 },
  { path: "/briticana-world", changeFrequency: "monthly", priority: 0.8 },
  { path: "/verification", changeFrequency: "monthly", priority: 0.7 },
  { path: "/apply", changeFrequency: "monthly", priority: 0.8 },
  { path: "/google-apply", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/collaborate", changeFrequency: "monthly", priority: 0.7 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms-and-conditions", changeFrequency: "yearly", priority: 0.4 },
  { path: "/refund-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/certification-policy", changeFrequency: "yearly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const lastModified = new Date("2026-12-19T00:00:00.000Z");

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const route of stageRoutes) {
    if (!route.startsWith("/internships/")) continue;
    entries.push({
      url: `${baseUrl}${route}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
