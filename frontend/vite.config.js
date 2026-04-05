import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const FLASK_API = "http://127.0.0.1:5000";

/** Proxy to Flask; on ECONNREFUSED return JSON so the UI shows a clear message (not empty 500). */
function proxyToFlask() {
  return {
    target: FLASK_API,
    changeOrigin: true,
    configure(proxy) {
      proxy.on("error", (err, _req, res) => {
        if (!res || res.writableEnded || res.headersSent) return;
        try {
          const msg =
            err.code === "ECONNREFUSED" || err.code === "ECONNRESET"
              ? "Flask is not running. Open a terminal, cd into CareAI\\backend, run python app.py, and leave it open."
              : `Cannot reach API (${err.code || "error"}): ${err.message}`;
          res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ error: msg }));
        } catch {
          /* ignore */
        }
      });
    },
  };
}

const apiProxy = {
  "/predict": proxyToFlask(),
  "/health": proxyToFlask(),
  "/auth": proxyToFlask(),
  "/models": proxyToFlask(),
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    proxy: apiProxy,
  },
});
