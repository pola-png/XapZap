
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
        pathname: '/**', // Allow any path on this hostname
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**', // Allow any path on this hostname
      },
      {
        protocol: 'http', // Also allow http for firebase storage
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**', // Allow any path on this hostname
      },
      // --- IMPORTANT: ADD THE PROBLEMATIC HOSTNAME FROM THE ERROR MESSAGE BELOW ---
      // Example:
      // {
      //   protocol: 'https', // or 'http'
      //   hostname: 'ACTUAL_HOSTNAME_FROM_ERROR_MESSAGE.com', // Replace this with the hostname from your browser console error
      //   port: '', // Usually empty, unless the URL has a specific port
      //   pathname: '/**', // Usually '/**' to allow all paths from this host
      // },
      // ---------------------------------------------------------------------------
    ],
  },
  experimental: {
    allowedDevOrigins: [
        "https://6000-firebase-studio-1748171296569.cluster-c3a7z3wnwzapkx3rfr5kz62dac.cloudworkstations.dev",
    ],
  },
};

export default nextConfig;
