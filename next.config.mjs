const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://*.firebaseapp.com",
  "frame-src 'self' https://*.firebaseapp.com https://www.youtube-nocookie.com https://aladin.cds.unistra.fr https://live.skieslive.com https://stellarium.com https://web.wwtassets.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const atlasPolicy = [
  "default-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/npm/aladin-lite@3.9.5/dist/aladin.js",
  "worker-src blob:",
  "style-src 'unsafe-inline'",
  "img-src https: data: blob:",
  "connect-src data: https://aladin.cds.unistra.fr https://alasky.cds.unistra.fr https://alaskybis.cds.unistra.fr https://alasky.unistra.fr https://simbad.cds.unistra.fr",
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const nextConfig = {
  poweredByHeader: false,
  images: {
    minimumCacheTTL: 86400,
    maximumRedirects: 0,
    remotePatterns: [
      new URL("https://cdn.eso.org/images/screen/potw1224a.jpg"),
      new URL("https://cdn.esawebb.org/archives/images/screen/weic2216a.jpg"),
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: policy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
      {
        source: "/aladin-viewer.html",
        headers: [
          { key: "Content-Security-Policy", value: atlasPolicy },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/aladin-viewer.js",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
    ];
  },
};
export default nextConfig;
