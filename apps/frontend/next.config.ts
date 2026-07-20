import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/login',
        destination: '/auth/login',
        permanent: true,
      },
      {
        source: '/logout',
        destination: '/auth/login',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
