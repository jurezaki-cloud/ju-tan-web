import type { MetadataRoute } from "next";
import { projectStudies } from "@/lib/data/project-studies";
import { siteConfig } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteConfig.url.replace(/\/$/, "");

  // Only date pages with a verified substantive change, independent of build time.
  const decemberUpdate = "2026-12-14";
  return [
    { url: `${origin}/free-apk-za-podjetja`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free`, lastModified: decemberUpdate, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free/qr-studio`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free/website-doctor`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free/pdf-master`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free/image-magic`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/free/kviz-slovenija`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/magic`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/izdelava-logotipa` },
    { url: `${origin}/potni-nalogi`, changeFrequency: "monthly", priority: 0.7 },
    ...projectStudies.map(({ slug }) => ({
      url: `${origin}/reference/${slug}`,
      ...(slug === "instalacije-the-end" ? { lastModified: decemberUpdate } : {}),
    })),
    {
      url: `${origin}/`,
      lastModified: decemberUpdate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${origin}/prejeti-racuni`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${origin}/ju-tan-office`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${origin}/razvoj-programske-opreme`,
      lastModified: decemberUpdate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${origin}/spletne-strani-in-ui-ux`,
      lastModified: decemberUpdate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${origin}/reference`,
      lastModified: decemberUpdate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${origin}/graficno-oblikovanje`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${origin}/kontakt`,
      lastModified: decemberUpdate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${origin}/politika-zasebnosti`,
      lastModified: decemberUpdate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${origin}/politika-piskotkov`,
      lastModified: decemberUpdate,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
