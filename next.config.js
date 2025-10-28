/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Configure output as standalone to work with Docker
  output: 'standalone',
  images: {
    domains: ['localhost', 'sylo.dev', 'www.sylo.dev'], // Added production domains
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
    ],
  },
  // Increase timeout for AWS SDK operations if needed
  serverRuntimeConfig: {
    asyncTimeout: 60000,
  },
};

module.exports = nextConfig;