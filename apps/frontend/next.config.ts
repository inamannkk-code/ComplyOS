import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: process.env.NEXT_STANDALONE === 'true' ? 'standalone' : undefined,
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/logout',
        destination: '/auth/login',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
