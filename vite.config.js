import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { parseAppMd } from "./scripts/app-md.js";

// הופך כל ייבוא של קובץ ‎.md לנתונים מוכנים, כבר בזמן ה-build
const appMarkdown = {
  name: "app-markdown",
  transform(code, id) {
    if (!id.endsWith(".md")) return null;
    const slug = path.basename(id, ".md");
    return { code: `export default ${JSON.stringify(parseAppMd(code, slug))};`, map: null };
  },
};

export default defineConfig({
  plugins: [appMarkdown, react()],
});
