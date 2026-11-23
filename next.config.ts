import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Same-origin proxy to the separately running Node.js/Express.js NT API.
  // Set NETWORK_API_ORIGIN to the Express HTTPS URL in deployed environments.
  async rewrites() {
    const origin = (process.env.NETWORK_API_ORIGIN || 'http://127.0.0.1:4100').replace(/\/$/, '');
    return [{ source: '/api/nt/:path*', destination: `${origin}/api/nt/:path*` }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
      ],
    }];
  },
};

export default nextConfig;
