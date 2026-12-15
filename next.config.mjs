/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // ✏️ Si reemplazas las imágenes de productos por fotos propias
    // subidas a otro servicio (Cloudinary, S3, tu CMS, etc.), agrega
    // aquí ese dominio; si no, Next.js bloqueará esas imágenes.
    // (Las ilustraciones genéricas están en /public/productos y las
    // fotos subidas desde el Dashboard no necesitan dominio.)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;
