import type { NextConfig } from 'next';
const config: NextConfig = {
  turbopack: { root: process.cwd() },
  trailingSlash: true,
  images: { unoptimized: true },
  redirects() {
    return [
      { source: '/en/home/Solutions/', destination: '/solutions/', permanent: true },
      { source: '/services/', destination: '/recycling/?market=US#pricing', permanent: true },
      { source: '/contact/', destination: '/support/', permanent: true },
      { source: '/mission/', destination: '/about-us/', permanent: true },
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
