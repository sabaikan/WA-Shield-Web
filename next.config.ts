import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['jimp', 'tesseract.js', 'adm-zip', 'adbkit-apkreader']
};

export default nextConfig;
