import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/projects", "/tasks", "/agents", "/chat", "/settings", "/api"],
    },
    sitemap: "https://lucy-ai-lovat.vercel.app/sitemap.xml",
  };
}
