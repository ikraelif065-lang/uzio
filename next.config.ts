import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Uzman profil fotoğrafları: örnek uzmanlar statik dosyadan, yeni uzmanlar
    // veritabanından (/api/experts/<slug>/photo) sunulur.
    localPatterns: [
      { pathname: "/experts/**", search: "" },
      { pathname: "/api/experts/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
