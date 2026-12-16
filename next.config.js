/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Lets Server Components/Route Handlers call forbidden()/unauthorized()
    // from 'next/navigation', rendering src/app/forbidden.js and
    // src/app/unauthorized.js respectively.
    authInterrupts: true,
  },
  images: {
    // Next.js 16 only serves quality values listed here; several <Image>
    // uses across the project pass quality={80} (e.g. Projects.js) on top
    // of the 75 default, so both need to be declared or those requests
    // 400 at build/runtime.
    qualities: [75, 80],
    localPatterns: [
      {
        pathname: '/api/image-proxy',
      },
      {
        pathname: '/images/**',
        search: '',
      },
      {
        pathname: '/_next/static/media/**',
        search: '',
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "blog.aone.no",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "blog.aone.no",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "flagcdn.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "tawk.link",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.s3.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        // Cover images for /blog articles, served by the newsroom Strapi CMS.
        protocol: "https",
        hostname: "newsroom-94y7.onrender.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: app.cal.com analytics.ahrefs.com https://embed.tawk.to https://*.tawk.to https://www.googletagmanager.com https://*.googletagmanager.com https://www.clarity.ms https://*.clarity.ms https://www.googleadservices.com https://www.google.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://apis.google.com https://accounts.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://embed.tawk.to https://*.tawk.to; connect-src 'self' https://blog.aone.no http://blog.aone.no wss://*.tawk.to https://*.tawk.to https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.googleapis.com https://*.firebasestorage.app https://*.firebaseio.com https://www.clarity.ms https://*.clarity.ms https://www.googleadservices.com https://www.google.com https://pagead2.googlesyndication.com https://ad.doubleclick.net https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.vapi.ai wss://api.vapi.ai https://*.vapi.ai wss://*.vapi.ai https://*.daily.co wss://*.daily.co; frame-src 'self' https://*.tawk.to https://www.googletagmanager.com https://aone-98ccf.firebaseapp.com https://accounts.google.com https://*.daily.co; img-src 'self' data: blob: https://flagcdn.com https://cdnjs.cloudflare.com https://purecatamphetamine.github.io https://storage.googleapis.com https://*.s3.amazonaws.com https://*.google-analytics.com https://*.googletagmanager.com https://*.tawk.to https://tawk.link https://www.clarity.ms https://*.clarity.ms https://googleads.g.doubleclick.net https://www.google.com https://pagead2.googlesyndication.com https://www.googleadservices.com https://*.googleusercontent.com; font-src 'self' https://fonts.gstatic.com https://embed.tawk.to https://*.tawk.to data:; media-src 'self' blob: https://*.vapi.ai https://*.daily.co; worker-src 'self' blob:;",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.aone.no",
          },
        ],
        destination: "https://aone.no/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "invoice.aone.no",
          },
        ],
        destination: "https://aone.no/client-login",
        permanent: true,
      },
      {
        source: "/oldsite",
        destination: "/",
        permanent: true,
      },
      {
        source: "/branding",
        destination: "/services/web-solution",
        permanent: true,
      },
      {
        source: "/branding-services",
        destination: "/services/web-solution",
        permanent: true,
      },
      {
        source: "/client-login",
        destination: "https://crm.aone.no",
        permanent: true,
      },
      {
        source: "/ai-chat",
        destination: "/services/ai-solution",
        permanent: true,
      },
      // Services were consolidated from 10 narrow pages into 5 (Web
      // Solution, AI Solution, Marketing, Photography, Videography) --
      // these preserve any existing inbound links/search rankings instead
      // of letting the old URLs 404.
      {
        source: "/services/web-development",
        destination: "/services/web-solution",
        permanent: true,
      },
      {
        source: "/services/ui-ux-design",
        destination: "/services/web-solution",
        permanent: true,
      },
      {
        source: "/services/branding",
        destination: "/services/web-solution",
        permanent: true,
      },
      {
        source: "/services/ai-chatbots",
        destination: "/services/ai-solution",
        permanent: true,
      },
      {
        source: "/services/ai-automations",
        destination: "/services/ai-solution",
        permanent: true,
      },
      {
        source: "/services/digital-marketing",
        destination: "/services/marketing",
        permanent: true,
      },
      {
        source: "/services/search-engine-optimization",
        destination: "/services/marketing",
        permanent: true,
      },
      {
        source: "/services/geo",
        destination: "/services/marketing",
        permanent: true,
      },
      {
        source: "/references/project-1",
        destination: "/references/kids-learning-portal",
        permanent: true,
      },
      {
        source: "/references/project-2",
        destination: "/references/saray-steakhouse-kro",
        permanent: true,
      },
      {
        source: "/references/project-3",
        destination: "/references/clean-masters-renhold",
        permanent: true,
      },
      {
        source: "/references/project-4",
        destination: "/references/tulips-beauty",
        permanent: true,
      },
      {
        source: "/references/project-5",
        destination: "/references/qfs-accountants",
        permanent: true,
      },
      {
        source: "/references/project-6",
        destination: "/references/rent-my-property-uk",
        permanent: true,
      },
      {
        // Was pointing at /references/kids-learning-portal-development,
        // a slug that has never existed in src/app/data/projects.js (the
        // real entry is "kids-learning-portal") -- the redirect fired
        // successfully but its destination itself 404'd, exactly the
        // broken-redirect-chain finding an SEO audit flagged.
        source: "/references/project-7",
        destination: "/references/kids-learning-portal",
        permanent: true,
      },
      {
        // Was pointing at /references/saray-beauty-parlour-website, which
        // has also never existed -- the only "Saray" project on file is
        // the steakhouse (saray-steakhouse / saray-steakhouse-kro), not a
        // beauty parlour, so there's no current page to confidently map
        // this legacy slug onto. Sending it to the references index
        // avoids a dead-end 404 without guessing wrong.
        source: "/references/project-8",
        destination: "/references",
        permanent: true,
      },
      {
        // Was pointing at /references/tulips-beauty-parlour-website, a
        // pre-rename slug for what is now "tulips-beauty".
        source: "/references/project-9",
        destination: "/references/tulips-beauty",
        permanent: true,
      },
      {
        // Legacy/shortened URLs with real inbound traffic (per SEO audit)
        // that never had a redirect rule at all.
        source: "/references/tulips",
        destination: "/references/tulips-beauty",
        permanent: true,
      },
      {
        source: "/references/qfs-accoutant",
        destination: "/references/qfs-accountants",
        permanent: true,
      },
      {
        // Leftover from an older URL-prefixed locale scheme (/no/...) --
        // language switching is now handled client-side via
        // LanguageContext with no URL prefix, so these paths have never
        // matched a real route since that migration.
        source: "/no",
        destination: "/",
        permanent: true,
      },
      {
        source: "/no/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        // Never a real route in this codebase, but flagged by the SEO
        // audit as receiving inbound traffic -- /blog is the closest
        // semantic match ("knowledge" content) rather than losing that
        // traffic to a dead end.
        source: "/knowledge",
        destination: "/blog",
        permanent: true,
      },
      // Specific posts from the old (pre-Strapi) blog, repeatedly flagged
      // by Ahrefs as 404s. /blog/[slug] already 301s any unmatched slug to
      // /blog, but that only runs after a database lookup confirms no
      // article matches -- these exact legacy slugs are redirected here
      // instead, at the routing layer, so they resolve immediately and
      // unambiguously without depending on that fallback.
      {
        source: "/blog/240",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/blog/how-to-identify-error-types-in-javascript",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/blog/are-you-writing-effective-javascript-code",
        destination: "/blog",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
