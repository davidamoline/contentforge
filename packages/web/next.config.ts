import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['@contentforge/core', 'sharp', '@resvg/resvg-js', 'better-sqlite3', 'satori'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        sharp: 'commonjs sharp',
        '@resvg/resvg-js': 'commonjs @resvg/resvg-js',
        satori: 'commonjs satori',
      });
    }
    return config;
  },
};

export default nextConfig;
