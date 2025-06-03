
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
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**', // Standardized to /**
      },
      {
        protocol: 'http',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**', // Standardized to /**
      }
    ],
  },
  experimental: {
    allowedDevOrigins: [
        "https://6000-firebase-studio-1748171296569.cluster-c3a7z3wnwzapkx3rfr5kz62dac.cloudworkstations.dev",
    ],
  },
};

export default nextConfig;
