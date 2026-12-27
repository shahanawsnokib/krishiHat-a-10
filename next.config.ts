import type { NextConfig } from "next";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

const config: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiUrl}/:path*` },
      { source: "/dashboard/operator/add-batch", destination: "/dashboard/operator/batches/new" },
      { source: "/dashboard/operator/my-batches/:path*", destination: "/dashboard/operator/batches/:path*" },
      { source: "/dashboard/user/:path*", destination: "/dashboard/buyer/:path*" },
    ];
  },
};

export default config;
