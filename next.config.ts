import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The link-preview image reads these at runtime; make sure they ship with the function.
  outputFileTracingIncludes: { "/og/[id]": ["./assets/fonts/**"] },
  // Put metadata in <head> for every client, not only known bots, so any chat app builds the link preview.
  htmlLimitedBots: /.*/,
};

export default nextConfig;
