/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Silence optional dependency warnings from WalletConnect/pino
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      'pino-pretty': false,
      'lokijs': false,
    }
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
}

export default nextConfig
