/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 🔒 VERSIÓN DEL SISTEMA: 2.0.1 - FORZAR RESET DE CACHÉ DE WEBPACK
  env: {
    NEXT_PUBLIC_APP_VERSION: '2.0.1',
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'storage.googleapis.com' },
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
      { protocol: 'https', hostname: 'storage.cloud.google.com' },
    ],
  },
};

module.exports = nextConfig;
