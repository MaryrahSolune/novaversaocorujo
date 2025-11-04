
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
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
    ],
  },
   webpack: (config, { isServer }) => {
    // Desativar o cache do compilador para forçar a reconstrução dos chunks
    config.cache = false;
    return config;
  },
  env: {
    NEXT_PUBLIC_STRIPE_PRICE_ID_SEEKER: process.env.STRIPE_PRICE_ID_SEEKER,
    NEXT_PUBLIC_STRIPE_PRICE_ID_ORACLE: process.env.STRIPE_PRICE_ID_ORACLE,
    NEXT_PUBLIC_STRIPE_PRICE_ID_MYSTIC: process.env.STRIPE_PRICE_ID_MYSTIC,
  }
};

export default nextConfig;
