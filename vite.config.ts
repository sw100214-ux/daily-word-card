import { existsSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import verses from "./src/data/verses.json" with { type: "json" };
import rights from "./src/data/copyright.json" with { type: "json" };

if (
  verses.some(
    (v) =>
      v.textMn &&
      !(
        rights.publishWeb &&
        rights.publishPng &&
        rights.attribution.trim() &&
        v.verified &&
        v.source.trim() &&
        v.rightsStatus === "notice_planned" &&
        rights.noticeStatus === "planned"
      ),
  )
) {
  throw new Error("본문 검수, 출처 및 공개 설정을 확인하세요.");
}
export default defineConfig({
  base: "/daily-word-card/",
  server: {
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/private/**"],
    },
  },
  plugins: [
    react(),
    {
      name: "local-reading",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use(
          "/daily-word-card/local-reading.json",
          (req, res) => {
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("Content-Type", "application/json");
            res.removeHeader("Access-Control-Allow-Origin");
            const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
              req.socket.remoteAddress || "",
            );
            if (!local || req.headers["sec-fetch-site"] !== "same-origin") {
              res.statusCode = 403;
              res.end("{}");
              return;
            }
            res.end(
              existsSync("private/review.json")
                ? readFileSync("private/review.json")
                : "{}",
            );
          },
        );
      },
    },
  ],
});
