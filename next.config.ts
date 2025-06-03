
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
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      // If the "Invalid src prop" error for next/image persists,
      // please find the EXACT hostname in the browser console error message
      // and add it here. For example:
      // {
      //   protocol: 'https',
      //   hostname: 'ACTUAL_HOSTNAME_FROM_ERROR.com', // Replace with the actual hostname
      //   port: '',
      //   pathname: '/**',
      // }
    ],
  },
  experimental: {
    allowedDevOrigins: [
        "https://6000-firebase-studio-1748171296569.cluster-c3a7z3wnwzapkx3rfr5kz62dac.cloudworkstations.dev",
    ],
  },
};

export default nextConfig;
