/** @type {import('next').NextConfig} */

const nextConfig = {
    trailingSlash: true,
    images: {
        unoptimized: true,
        // Project icons and screenshots are read from each project's GitHub repo.
        remotePatterns: [
            { protocol: "https", hostname: "raw.githubusercontent.com" },
            { protocol: "https", hostname: "cdn.jsdelivr.net" },
        ],
    },
};

export default nextConfig;
