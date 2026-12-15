/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // Inlined at build time so the first client render can match the prerendered
    // HTML for date-dependent text. See lib/use-current-month.js.
    NEXT_PUBLIC_BUILD_MONTH: new Date().toISOString().slice(0, 7),
  },
  images: {
    // Images are pre-sized WebP files imported from public/images, so they are served
    // as static, long-cached assets instead of going through /_next/image.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.postimg.cc',
      },
      {
        protocol: 'https',
        hostname: 'assets.aceternity.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
      },
    ],
  },
};

export default nextConfig;
