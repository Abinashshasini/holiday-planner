/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    // AVIF first (smallest), then WebP; Next picks what the browser supports.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
    // loader: 'cloudinary',
    // path: 'https://res.cloudinary.com/dcudnuu04/image/upload',
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.pdf$/,
      use: [
        {
          loader: "file-loader",
          options: {
            name: "[path][name].[ext]",
            publicPath: "/_next/static/files",
            outputPath: "static/files",
          },
        },
      ],
    });

    return config;
  },
  turbopack: {},
  // The old service pages are now sections of /car-booking. 308 keeps their search ranking.
  async redirects() {
    return [
      { source: "/our-services/car-rental-and-booking", destination: "/car-booking#rates", permanent: true },
      { source: "/our-services/luxury-car-wedding-car", destination: "/car-booking#luxury", permanent: true },
      { source: "/our-services/tempo-traveler-booking", destination: "/car-booking#groups", permanent: true },
      { source: "/our-services", destination: "/car-booking", permanent: true },
    ];
  },
  // inlineCss was removed: it copied all CSS into every page twice (once as <style>, once in the
  // page data), making each page ~74 KB gzipped and uncacheable. One shared CSS file is smaller and cached.
};
export default nextConfig;
