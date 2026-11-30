# Protocols · השוואת עדי נוסח — eLijah-Lab

אתר סטטי (בלי שרת ובלי תלות חיצונית) להשוואה בין Boutmy מהדורה 2, Boutmy מהדורה 3 ו-Sharapov 1905.
שכבת הטקסטים בלבד. המערכת הקודמת (על בסיס De Michelis) כלולה בתיקייה `legacy/`, ויש אליה כפתור בראש האתר.

התיעוד המלא (תוכני וטכני, תמונת מצב, מגבלות ואיך ממשיכים) נמצא **בתוך האתר**, בלשונית "תיעוד", בשלוש שפות.

## העלאה ל-GitHub Pages (במקום המערכת הקודמת)

1. במאגר הקיים: למחוק את הקבצים הישנים בשורש (או לפתוח מאגר חדש).
2. להעלות את **כל תוכן** החבילה הזו לשורש המאגר, כך ש-`index.html` יהיה בשורש (וגם `.nojekyll`, `assets/`, `legacy/`).
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. הכתובת הראשית היא האתר החדש, והמערכת הקודמת ב-`<כתובת>/legacy/`.

הסיסמה זהה לזו של המערכת הקודמת (כניסה אחת פותחת את שתיהן באותו כרטיסייה). זה מנעול נוחות בלבד, לא אבטחה אמיתית: הנתונים נמצאים בדף עצמו.

## סמל המעבדה

להניח את קובץ הסמל בשם `assets/lab-logo.svg` (או `.svg` אחר באותו שם). האתר טוען אותו אוטומטית בכותרת, במסך הכניסה, בדף הבית ובתחתית.
כל עוד הקובץ חסר מוצג במקומו שם כתוב `eLijah-Lab` בצבעי המעבדה.

## מבנה

```
index.html            האתר החדש
assets/               style.css, app.js, i18n.js, docs.js, gate.js, data.js, fonts/
legacy/               המערכת הקודמת (כולל כפתור חזרה לאתר החדש)
tools/build_data.py   בונה את assets/data.js מפלט protocols-prep (יישור, פסקאות, קבוצות, קישורים)
tools/test_ui.py      בדיקת עשן בדפדפן (Playwright)
```

## בנייה מחדש (אחרי תיקונים)

```bash
cd protocols-prep && python build.py --test      # אחרי עדכון overrides/
cd ../site && python3 tools/build_data.py ../protocols-prep/output assets/data.js
python3 tools/test_ui.py                         # אופציונלי
```

גופנים משובצים (תת-קבוצות): Liberation Serif ו-Inter, ברישיון SIL OFL. ראו `assets/fonts/LICENSES.txt`.
