// האפליקציות נטענות מקובצי MD: src/content/apps/<slug>.md
// שם הקובץ = slug. השדות בראש הקובץ (front matter), והטקסט שמתחתיו = התיאור המפורט.
// הפענוח קורה בזמן build (ראו scripts/app-md.js), כאן מגיעים נתונים מוכנים.
// הסדר והקטגוריות: src/content/catalog.json. אפליקציה שלא ברשימת order מוצגת בסוף.
import catalog from "../content/catalog.json";

const files = import.meta.glob("../content/apps/*.md", { import: "default", eager: true });

const rank = (slug) => {
  const i = catalog.order.indexOf(slug);
  return i === -1 ? Infinity : i;
};

export const categories = catalog.categories;
export const apps = Object.values(files).sort(
  (a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug)
);
