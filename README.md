# Dvir Studio

**עברית:** מרכז האפליקציות והמשחקים שבניתי, במקום אחד: משחקים, אפליקציות לימוד לילדים וכלים מקצועיים. לכל אפליקציה יש עמוד עם תיאור וכפתור להפעלה. האתר בנוי ב-Vite ו-React, בעברית ובפריסת RTL, וכל התוכן מנוהל בקובצי JSON.

**English:** A hub for the apps and games I've built: games, learning apps for kids, and professional tools. Each app has its own page with a description and a launch button. The site is built with Vite and React, in Hebrew (RTL), and all content is managed in JSON files.

Live site: https://dvir-studio.vercel.app

---

## הוספת אפליקציה
1. פותחים את `src/data/apps.json` ומוסיפים אובייקט לרשימת `apps` (אפשר להעתיק קיים).
2. צילום מסך: שומרים את התמונה ב-`public/screenshots/` (למשל `flight.png`) וכותבים בשדה `image` את הנתיב `/screenshots/flight.png`. אם השדה ריק, מוצג כיסוי צבעוני עם האימוג'י.
3. קטגוריה חדשה: מוסיפים ל-`categories` באותו קובץ.
4. שם מותג, טקסט "אודות" וקישורים: `src/data/site.json`.

שדות של אפליקציה: `slug` (באנגלית, ייחודי), `title`, `category`, `emoji`, `status` (`live` או `building`), `description`, `details`, `tech` (רשימה; ריקה = האזור הטכני מוסתר), `image`, `url`, `github`.

## הרצה מקומית
```
npm install
npm run dev
```

## פריסה ב-Vercel
דוחפים ל-GitHub, ב-Vercel בוחרים Import Project. ההגדרות מזוהות אוטומטית (Vite). אין צורך בהגדרות נוספות.
