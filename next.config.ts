import type { NextConfig } from "next";

const primusRuntime = [
  "./node_modules/@primuslabs/zktls-core-sdk/dist/**/*",
  "./node_modules/@primuslabs/zktls-core-sdk/build/Release/**/*",
  "./node_modules/@primuslabs/zktls-core-sdk/native/**/*",
  "./node_modules/@primuslabs/zktls-core-sdk/package.json",
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["@primuslabs/zktls-core-sdk"],
  outputFileTracingIncludes: {
    "/api/**/*": primusRuntime,
    "/api/attest": primusRuntime,
    "/api/verify": primusRuntime,
    "/api/status": primusRuntime,
  },
};

export default nextConfig;
