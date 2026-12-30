/** Static export served at /modelops on the resume site; `npm run build` writes it to ../modelops. */
const basePath = "/modelops";
const nextConfig = { output: "export", basePath, trailingSlash: true, env: { BASE_PATH: basePath }, images: { unoptimized: true }, reactStrictMode: true };
export default nextConfig;
