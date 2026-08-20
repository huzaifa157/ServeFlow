import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emits a self-contained server bundle with only the traced runtime
  // dependencies, so the Docker image does not ship node_modules.
  output: "standalone",

  images: {
    // Editorial photography is served from Unsplash's image CDN. Scoped to the
    // single host rather than a wildcard so next/image can't be pointed at
    // arbitrary origins.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
