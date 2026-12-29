import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/login/", "/account/", "/checkout/", "/api/", "/studio"],
      },
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "Claude-User",
          "anthropic-ai",
          "Google-Extended",
          "PerplexityBot",
          "Perplexity-User",
          "Meta-ExternalAgent",
          "FacebookBot",
          "Applebot-Extended",
          "Amazonbot",
          "CCBot",
          "Bytespider",
          "cohere-ai",
          "Diffbot",
          "YouBot",
        ],
        allow: "/",
      },
    ],
    sitemap: "https://rutarent.com/sitemap.xml",
  };
}
