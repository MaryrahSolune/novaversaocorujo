/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  env: {
    NEXT_PUBLIC_STRIPE_PRICE_ID_SEEKER: process.env.STRIPE_PRICE_ID_SEEKER,
    NEXT_PUBLIC_STRIPE_PRICE_ID_ORACLE: process.env.STRIPE_PRICE_ID_ORACLE,
    NEXT_PUBLIC_STRIPE_PRICE_ID_MYSTIC: process.env.STRIPE_PRICE_ID_MYSTIC,
  },
  webpack: (config, { isServer }) => {
    // Desativa o cache do Webpack para resolver ChunkLoadErrors em dev.
    if (!isServer) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;
