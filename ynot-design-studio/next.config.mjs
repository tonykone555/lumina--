/** @type {import('next').NextConfig} */
const config = { reactStrictMode: true, eslint: { ignoreDuringBuilds: false }, async redirects(){return [{source:"/interactive-villas",destination:"/interactive-villas/index.html",permanent:false}]} };
export default config;

