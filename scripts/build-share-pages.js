// רץ אחרי vite build. יוצר לכל אפליקציה קובץ dist/<slug>/index.html:
// אותו אתר בדיוק, אבל עם כותרת, תיאור ותגיות Open Graph של האפליקציה,
// כדי שקישור שנשלח בווטסאפ יציג כרטיס משלה (הבוט של ווטסאפ לא מריץ JavaScript).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseAppMd } from "./app-md.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const appsDir = path.join(root, "src/content/apps");
const site = JSON.parse(fs.readFileSync(path.join(root, "src/data/site.json"), "utf8"));

// נתיבים שהאתר כבר משתמש בהם, ולכן אסור שיהיו slug של אפליקציה
const RESERVED = new Set(["about", "admin", "assets", "screenshots", "index", "404"]);
for (const name of fs.readdirSync(path.join(root, "public"))) RESERVED.add(name.replace(/\.[^.]+$/, ""));

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const abs = (p) => (/^https?:\/\//.test(p) ? p : site.url + (p.startsWith("/") ? p : "/" + p));

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const errors = [];
let count = 0;

for (const file of fs.readdirSync(appsDir).filter((f) => f.endsWith(".md"))) {
  const slug = file.replace(/\.md$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    errors.push(`${file}: שם הקובץ (slug) חייב להיות באנגלית, אותיות קטנות, ספרות ומקפים בלבד`);
    continue;
  }
  if (RESERVED.has(slug)) {
    errors.push(`${file}: ה-slug "${slug}" שמור לאתר עצמו. שנה את שם הקובץ`);
    continue;
  }

  const app = parseAppMd(fs.readFileSync(path.join(appsDir, file), "utf8"), slug);
  const title = `${app.title} | ${site.brand}`;
  const url = `${site.url}/${slug}`;
  // סדר עדיפויות: אייקון מרובע (נראה טוב בתמונה הממוזערת המרובעת של ווטסאפ) > צילום מסך > ברירת מחדל
  const pic = app.icon || app.image;
  const image = pic ? abs(pic) : `${site.url}/og-default.png`;

  const tags = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.brand)}" />`,
    `<meta property="og:locale" content="he_IL" />`,
    `<meta property="og:title" content="${esc(app.title)}" />`,
    `<meta property="og:description" content="${esc(app.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
  ].join("\n    ");

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(app.description)}" />`)
    .replace(/\s*<\/head>/, `\n    ${tags}\n  </head>`);

  fs.mkdirSync(path.join(dist, slug), { recursive: true });
  fs.writeFileSync(path.join(dist, slug, "index.html"), html);
  count++;
}

if (errors.length) {
  console.error("\nשגיאה ביצירת עמודי השיתוף:\n- " + errors.join("\n- ") + "\n");
  process.exit(1);
}
console.log(`share pages: ${count} written to dist/<slug>/index.html`);
