import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['razorpay'],
  allowedDevOrigins: ['192.168.1.51'],
};

export default nextConfig;
