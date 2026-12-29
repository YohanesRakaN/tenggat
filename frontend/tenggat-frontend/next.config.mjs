/** @type {import('next').NextConfig} */
const nextConfig = {
  // PRD: Cache Components (dan partialPrefetching yang bergantung padanya)
  // tidak boleh aktif di v1 karena data terpisah per organisasi.
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
