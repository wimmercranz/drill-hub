import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/email";

/** Search engines and AI crawlers may read the public drill library, never personal or team pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/me", "/settings", "/teams", "/admin", "/join/", "/invite/", "/reset-password/", "/welcome", "/auth/", "/u/"],
      },
    ],
    sitemap: `${appUrl()}/sitemap.xml`,
    host: appUrl(),
  };
}
