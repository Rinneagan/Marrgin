/** @type {import('next').NextConfig} */
const nextConfig = {
  // Put titles and share previews in the page head for every visitor. By default Next only does
  // this for the bots it knows, so previews would be missing in other apps.
  htmlLimitedBots: /.*/,
  // The author's two earlier accounts lead to the main profile
  async redirects() {
    const oldProfiles = ["trWzgTvRoCV3vsy8KRvQAHB5bPP2", "O0ePpSc6JTUrMKZ0cLZ2FM7eGPh2"].map(id => ({
      source: `/user/${id}`,
      destination: "/user/54WZPYBFR8VIPv9qpIDn1FI0bcz1",
      permanent: false,
    }));
    // Anthologies were removed for now. Saved ones are still in the database.
    const oldAnthologies = ["/collections/:id*", "/playlist/:id*"].map(source => ({
      source,
      destination: "/explore",
      permanent: false,
    }));
    return [...oldProfiles, ...oldAnthologies];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=()",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

module.exports = nextConfig;
