import type { NextConfig } from 'next';
const config: NextConfig = {
  turbopack: { root: process.cwd() },
  trailingSlash: true,
  // The automatic 308 runs before custom redirects. Handle the legacy URL first.
  skipTrailingSlashRedirect: true,
  images: { unoptimized: true },
  redirects() {
    return [
      { source: '/admin/pricing/', destination: '/admin/recycling/', permanent: true },
      { source: '/admin/delivery/', destination: '/admin/recycling/delivery/', permanent: true },
      { source: '/about', destination: '/about-us/', statusCode: 301 },
      // Preserve Next's slash behavior for other pages and files. The inner $
      // keeps the optional trailing slash on custom rules from matching a canonical URL.
      {
        source: '/:file((?!\\.well-known(?:/.*)?)(?:[^/]+/)*[^/]+\\.\\w+)/',
        destination: '/:file',
        permanent: true,
        missing: [{ type: 'header', key: 'x-nextjs-data' }],
      },
      {
        source: '/:page((?!\\.well-known(?:/.*)?)(?:[^/]+/)*[^/.]+$)',
        destination: '/:page/',
        permanent: true,
      },
      { source: '/en/home/Solutions/', destination: '/solutions/', permanent: true },
      { source: '/services/', destination: '/recycling/?market=US#pricing', permanent: true },
      { source: '/contact/', destination: '/support/', permanent: true },
      {
        source: '/PVCirconomy',
        destination: '/',
        permanent: true,
      },
      {
        source: '/PVCirconomy/:path*',
        destination: '/:path*',
        permanent: true,
      },
    ];
  },
};
export default config;
