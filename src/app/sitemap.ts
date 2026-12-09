import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/about",
    "/construction",
    "/donations",
    "/transparency",
    "/poojas",
    "/irumudi",
    "/annadanam",
    "/events",
    "/gallery",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/donation-disclaimer",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/donations" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/donations" || route === "/transparency" ? 0.9 : 0.8,
  }));
}
