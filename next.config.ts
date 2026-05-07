import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    typescript: {
        // ⚠️ 强行忽略打包时的 TS 类型报错
        ignoreBuildErrors: true,
    },
    eslint: {
        // 强行忽略打包时的 ESLint 警告
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;