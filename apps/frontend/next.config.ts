import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
