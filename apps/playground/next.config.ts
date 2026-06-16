import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@eden-ui/core', '@eden-ui/ai', '@eden-ui/react-editor', '@eden-ui/ui'],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
