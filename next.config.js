/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',

  eslint: {
    ignoreDuringBuilds: true,
  },

  webpack: (config) => {
    config.resolve.fallback = {
      bufferutil: false,
      "utf-8-validate": false,
    };
    return config;
  },

  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
