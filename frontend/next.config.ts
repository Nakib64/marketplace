import type { NextConfig } from "next";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
let extraApiPattern: { protocol: 'http' | 'https'; hostname: string } | null = null;
try {
  const parsed = new URL(apiUrl);
  if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    extraApiPattern = {
      protocol: parsed.protocol === 'https:' ? 'https' : 'http',
      hostname: parsed.hostname,
    };
  }
} catch {
  // Ignore invalid build-time URL and fall back to default allowed hosts
}

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  // Standalone output is for self-hosted Docker containers; Vercel handles server tracing natively
  output: process.env.VERCEL ? undefined : 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: '127.0.0.1' },
      ...(extraApiPattern ? [extraApiPattern] : []),
    ],
  },
};

export default nextConfig;
