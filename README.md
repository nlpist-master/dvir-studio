# Dvir Studio

**עברית:** מרכז האפליקציות והמשחקים שבניתי, במקום אחד: משחקים, אפליקציות לימוד לילדים וכלים מקצועיים. לכל אפליקציה יש עמוד עם תיאור וכפתור להפעלה. האתר בנוי ב-Vite ו-React, בעברית ובפריסת RTL, וכל אפליקציה מתוארת בקובץ Markdown משלה.

**English:** A hub for the apps and games I've built: games, learning apps for kids, and professional tools. Each app has its own page with a description and a launch button. The site is built with Vite and React, in Hebrew (RTL), and each app is described in its own Markdown file.

Live site: https://dvir-studio.vercel.app

---

## הוספת אפליקציה
1. יוצרים קובץ `src/content/apps/<slug>.md` (אפשר להעתיק קיים). שם הקובץ הוא ה-slug והכתובת באתר: `dvir-studio.vercel.app/<slug>`. באנגלית, אותיות קטנות ומקפים.
2. בראש הקובץ, בין שני קווי `---`, נמצאים השדות. מתחתם כותבים את התיאור המפורט בחופשיות (Markdown: פסקאות, רשימות, **הדגשות**).
3. צילום מסך: שומרים את התמונה ב-`public/screenshots/` (למשל `flight.png`) וכותבים בשדה `image` את הנתיב `/screenshots/flight.png`. אם השדה ריק, מוצג כיסוי צבעוני עם האימוג'י.
4. סדר האפליקציות וקטגוריות: `src/content/catalog.json` (`order` היא רשימת ה-slugs לפי הסדר; אפליקציה שלא ברשימה מוצגת בסוף).
5. שם מותג, טקסט "אודות" וקישורים: `src/data/site.json`.

שדות של אפליקציה: `title`, `category`, `emoji`, `status` (`live` או `building`), `pricing` (`free` = גישה חופשית, `paid` = בתשלום; חובה), `featured`, `description` (שורה אחת לכרטיס), `tech` (רשימה; ריקה = האזור הטכני מוסתר), `image` (צילום מסך), `icon` (אופציונלי: כתובת של אייקון מרובע; מוצג בכרטיס, במרכז עמוד האפליקציה ובכרטיס השיתוף בווטסאפ), `url`, `github`.

## הרצה מקומית
```
npm install
npm run dev
```

## פריסה ב-Vercel
דוחפים ל-GitHub, ב-Vercel בוחרים Import Project. ההגדרות מזוהות אוטומטית (Vite). אין צורך בהגדרות נוספות.
