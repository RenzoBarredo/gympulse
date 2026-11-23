import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // robots.txt is only a crawler hint; authentication + RLS protect private data.
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/login', '/signup'],
        disallow: [
          '/dashboard', '/profile', '/workouts', '/goals',
          '/progress', '/insights', '/reports', '/api', '/auth', '/setup',
        ],
      },
    ],
  };
}
