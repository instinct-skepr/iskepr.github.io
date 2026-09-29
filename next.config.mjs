/** @type {import('next').NextConfig} */

const nextConfig = {
    trailingSlash: true,
    images: {
        unoptimized: true,
    },
    allowedDevOrigins: ['192.168.1.100'],
};

export default nextConfig;
