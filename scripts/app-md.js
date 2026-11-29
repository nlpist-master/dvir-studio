// קורא קובץ MD של אפליקציה והופך אותו לאובייקט נתונים.
// רץ רק בזמן build (ב-Node), כך שספריות הפענוח לא נשלחות לדפדפן של המבקר.
// משמש גם את האתר (דרך vite.config.js) וגם את הסקריפטים הבאים (כרטיסי שיתוף, ממשק ניהול).
import fm from "front-matter";
import { marked } from "marked";

export function parseAppMd(raw, slug) {
  const { attributes, body } = fm(raw);
  // חובה לציין במפורש, כדי שאפליקציה בתשלום לא תסומן בטעות כחינמית
  if (!["free", "paid"].includes(attributes.pricing)) {
    throw new Error(`${slug}.md: השדה pricing חייב להיות free או paid (כרגע: ${attributes.pricing ?? "חסר"})`);
  }
  return {
    ...attributes,
    slug,
    tech: attributes.tech || [],
    detailsHtml: marked.parse(body.trim()),
  };
}
