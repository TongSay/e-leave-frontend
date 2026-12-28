import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
const apiProxyTarget = process.env.API_PROXY_TARGET || "http://127.0.0.1:3000";
export default defineConfig({
  plugins: [vue()],
  server: {
    host: "0.0.0.0",
    allowedHosts: [".e2b.app"],
    proxy: {
      "/api": { target: apiProxyTarget, changeOrigin: true },
      // Keep application credentials separate from the host's preview authorization.
      "^/dayleaf-service/": {
        target: apiProxyTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dayleaf-service\//, "/api/v1/"),
        configure(proxy) {
          proxy.on("proxyReq", (out, req) => {
            const token = req.headers["x-dayleaf-session"];
            out.removeHeader("authorization");
            out.removeHeader("x-dayleaf-session");
            out.removeHeader("cookie");
            if (typeof token === "string") out.setHeader("authorization", `Bearer ${token}`);
          });
          proxy.on("proxyRes", (res) => {
            res.headers["cache-control"] = "private, no-store";
          });
        },
      },
    },
  },
});
