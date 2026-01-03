/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // TypeScript and ESLint configuration for builds
  typescript: {
    // Set to true only if you want to ignore type errors during build
    // ignoreBuildErrors: false,
  },
  eslint: {
    // Set to true only if you want to ignore ESLint errors during build
    // ignoreDuringBuilds: false,
  },
}

module.exports = nextConfig
