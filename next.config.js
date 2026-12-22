/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: false,
    },
    // Performance optimizations
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production',
    },
    experimental: {
        optimizeCss: true,
        inlineCss: true,
        optimizePackageImports: ['three', 'suncalc'],
    },
    allowedDevOrigins: ['127.0.0.1', 'localhost'],
    images: {
        unoptimized: true,
    },
    async redirects() {
        const monthSlugs = [
            'ianuarie',
            'februarie',
            'martie',
            'aprilie',
            'mai',
            'iunie',
            'iulie',
            'august',
            'septembrie',
            'octombrie',
            'noiembrie',
            'decembrie',
        ];

        return [
            {
                source: '/calendar-solunar-2026',
                destination: '/solunar-2026',
                permanent: true,
            },
            {
                source: '/tabela-solunar-2026',
                destination: '/solunar-2026',
                permanent: true,
            },
            {
                source: '/solunare-2026',
                destination: '/solunar-2026',
                permanent: true,
            },
            {
                source: '/calendarul-pescarului-2026',
                destination: '/calendar-pescuit-2026',
                permanent: true,
            },
            // Capture residual demand on prior-year queries (e.g. "calendar pescuit 2024").
            { source: '/calendar-pescuit-2024', destination: '/calendar-pescuit-2026', permanent: true },
            { source: '/calendar-pescuit-2025', destination: '/calendar-pescuit-2026', permanent: true },
            { source: '/solunar-2024', destination: '/solunar-2026', permanent: true },
            { source: '/solunar-2025', destination: '/solunar-2026', permanent: true },
            { source: '/solunar-pescuit-2024', destination: '/solunar-pescuit-2026', permanent: true },
            { source: '/solunar-pescuit-2025', destination: '/solunar-pescuit-2026', permanent: true },
            // Year-less URLs (/solunar-mai, /solunar-pescuit, /calendar-pescuit) are
            // redirected in middleware to the year people are planning for.
            { source: '/calendar-solunar-2027', destination: '/solunar-2027', permanent: true },
            { source: '/tabela-solunar-2027', destination: '/solunar-2027', permanent: true },
            { source: '/solunare-2027', destination: '/solunar-2027', permanent: true },
            { source: '/calendarul-pescarului-2027', destination: '/calendar-pescuit-2027', permanent: true },
            ...monthSlugs.flatMap((month) => [
                {
                    source: `/solunar-pescuit-${month}-2027`,
                    destination: `/solunar-${month}-2027`,
                    permanent: true,
                },
                {
                    source: `/solunar-pescuit-${month}-2026`,
                    destination: `/solunar-${month}-2026`,
                    permanent: true,
                },
                {
                    source: `/blog/solunar-${month}-2026`,
                    destination: `/blog/solunar-${month}-2026-ghid`,
                    permanent: true,
                },
            ]),
        ];
    },
    async headers() {
        const isProduction = process.env.NODE_ENV === 'production';

        if (!isProduction) {
            return [
                {
                    source: '/(.*)',
                    headers: [
                        { key: 'X-Frame-Options', value: 'DENY' },
                        { key: 'X-Content-Type-Options', value: 'nosniff' },
                        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    ],
                },
                {
                    source: '/_next/:path*',
                    headers: [
                        { key: 'Cache-Control', value: 'no-store' },
                    ],
                },
            ];
        }

        return [
            {
                source: '/(.*)',
                headers: [
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                ],
            },
            {
                // Generated social images are assets, not indexable landing pages.
                source: '/:path*/opengraph-image',
                headers: [
                    { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
                ],
            },
            {
                // Same for Twitter/X image routes when present.
                source: '/:path*/twitter-image',
                headers: [
                    { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
                ],
            },
            {
                // Keep framework assets out of Google's page index reports.
                source: '/_next/static/:path*',
                headers: [
                    { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
                ],
            },
            {
                // Public pages, excluding the live calendars overridden below.
                source: '/:path*',
                headers: [
                    { key: 'Cache-Control', value: 'public, s-maxage=3600, stale-while-revalidate=86400' },
                ],
            },
            // The live planner includes a timestamp and location in the request.
            ...['/', '/azi', '/prognoza'].map(source => ({
                source,
                headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
            })),
            {
                // Cache static assets for 1 year
                source: '/(.*)\\.(ico|png|jpg|jpeg|gif|webp|svg|woff|woff2|ttf|eot)',
                headers: [
                    { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
                ],
            },
            {
                // Cache JS and CSS for 1 year (they have hashes in filenames)
                source: '/_next/static/(.*)',
                headers: [
                    { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
                    { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
                ],
            },
            // Markdown for agents is served at the HTML page's own URL (middleware),
            // so the CDN must never keep it, or browsers could get Markdown.
            ...[
                { source: '/:path*', has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }] },
                { source: '/(.*)\\.md' },
                { source: '/md/:path*' },
                { source: '/mcp' },
            ].map((rule) => ({ ...rule, headers: [{ key: 'Cache-Control', value: 'private, no-store' }] })),
        ];
    },
};

module.exports = nextConfig;
