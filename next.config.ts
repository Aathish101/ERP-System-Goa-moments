
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow access from devices on your local Wi-Fi network
  allowedDevOrigins: [
    "192.168.0.4",
    "localhost",
    "127.0.0.1",
    "192.168.0.6",
    "192.168.0.5",
    "192.168.0.8",
  ],
};

export default nextConfig;
