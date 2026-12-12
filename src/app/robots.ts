import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/studio/"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/studio/"],
      },
    ],
    sitemap: "https://www.holidayplanner.agency/sitemap.xml",
    host: "https://www.holidayplanner.agency",
  };
}
