import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import verses from "./src/data/verses.json" with { type: "json" };
import rights from "./src/data/copyright.json" with { type: "json" };

if (
  verses.some(
    (v) =>
      v.textMn &&
      !(
        rights.web &&
        rights.png &&
        rights.attribution.trim() &&
        v.verified &&
        v.source.trim() &&
        v.rightsStatus === "approved"
      ),
  )
) {
  throw new Error(
    "승인되지 않은 본문이 포함되어 있습니다. textMn을 비워 주세요.",
  );
}
export default defineConfig({ base: "/daily-word-card/", plugins: [react()] });
