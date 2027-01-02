import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  async redirects() {
    return [
      { source: "/buy-materials", destination: "/raw-materials/buy-materials", permanent: false },
      { source: "/loads", destination: "/dispatch", permanent: false },
      { source: "/daily", destination: "/reports", permanent: false },
      { source: "/orders/order-korean", destination: "/orders/korean", permanent: false },
      { source: "/orders/order-dabulla", destination: "/orders/dabulla", permanent: false },
    ];
  },
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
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
