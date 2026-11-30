/* Documentation page (content + technical + state + how to continue), three languages. {{STATE}} is filled from DATA.meta. */
window.DOCS = {
he: `
<h2>על האתר</h2>
<p>פלטפורמה להשוואה בין שלושה עדי נוסח רוסיים מוקדמים של «הפרוטוקולים של זקני ציון»: <b>Boutmy מהדורה 2</b> (B2), <b>Boutmy מהדורה 3</b> (B3) ו-<b>Sharapov, מוסקבה 1905</b> (SH). הטקסטים הם תעתוקים שתוקנו על ידי סבטלנה נטקוביץ׳, והוכנו לעיבוד על ידי ליאת בונן ואליעזר באומגרטן. <b>האתר מציג את שכבת הטקסטים בלבד.</b> שום חומר מהספר של De Michelis לא נכנס אליו, וההפרדה בין השכבות מכוונת.</p>
<p>ההשוואה נעשית בשלוש רמות: (1) מבנה כללי, כלומר לאן עבר כל פרוטוקול; (2) מבנה בתוך פרוטוקול, כלומר איך הפסקאות נעו; (3) שינויי נוסח במילים בתוך פסקה מקבילה.</p>
<h2>איך משתמשים</h2>
<ul>
<li><b>קריאה וסינופסיס:</b> בוחרים דפוס בסיס, וכל המהדורה מוצגת בסדרו, עם הפסקאות המקבילות של שני העדים האחרים לצידן. אפשר להסתיר עדים, לעבור בין פרוטוקול אחד לכל המהדורה, ולהפעיל את שכבות האיטליקס, ההשלמות וההערות. בעמודות האחרות מודגש כל הבדל מדפוס הבסיס, ובעמודת הבסיס מודגשת מילה רק אם היא שונה בכל העדים האחרים. מעבר עם העכבר על מילה מראה את המקבילה שלה, ולחיצה פותחת חלונית (הדגשת מקבילות, הערה, תיקון OCR).</li>
<li><b>תנועת פרוטוקולים:</b> גרף שמראה איך הפרוטוקולים עברו בין B3, B2 ו-SH. הסדר המעורבב של B3 נראה בבירור. לחיצה על תיבה פותחת את הפסקאות שלה.</li>
<li><b>פסקאות בפרוטוקול:</b> כל פסקה היא תיבה, והקווים מראים התאמה, פיצול, איחוד וארגון מחדש.</li>
<li><b>שינויי מילים:</b> השוואה בין שני עדים כשהשינויים משולבים בטקסט: מה הושמט, מה נוסף ומה הוחלף. אפשר גם להשוות את ההקדמות זו מול זו.</li>
<li><b>חיפוש:</b> חיפוש מנורמל או מדויק, עם * כתו כללי. התוצאות מוצגות כפסקאות מקבילות, והמילה והמקבילה שלה מודגשות בכל העדים. הקונקורדנציה והתדירות סגורות כברירת מחדל ונפתחות בלחיצה.</li>
<li><b>מפת דמיון:</b> אחוז המילים הזהות בכל פרוטוקול. תקציר השינויים סגור כברירת מחדל.</li>
<li><b>רשימת הבדלים:</b> טבלה של כל ההבדלים בין שני עדים, עם סינון לפי סוג, פרוטוקול וטקסט, וייצוא ל-CSV. לחיצה על שורה פותחת את ההשוואה באותה פסקה.</li>
<li><b>הערות ותיקוני OCR:</b> לחיצה על מילה בכל מסך פותחת חלונית עם המקבילות שלה, ובה אפשר להוסיף הערה או לסמן תיקון OCR. הכול נשמר בדפדפן הזה, ואפשר לייצא ל-CSV או ל-JSON (לשונית "הערות").</li>
<li><b>בית והמערכת הקודמת:</b> דף הבית מציע השוואות מהירות והמלצות מה לראות קודם. הכפתור "המערכת הקודמת" פותח את המערכת שנבנתה על מהדורת De Michelis, והיא כלולה באותה חבילה.</li>
<li><b>קישורים ומעבר מהיר:</b> לכל פסקה בתצוגת הקריאה יש כפתור להעתקת קישור, ופס הפרוטוקולים מעל הטקסט מאפשר מעבר מהיר. בחיפוש יש מקשים לאותיות טרום-רפורמה.</li>
<li><b>בדיקה:</b> סימון גבולות פסקה וחיבורי מילים שהמערכת לא הייתה בטוחה בהם, וייצוא ל-CSV.</li>
<li><b>סוגי הבדלים:</b> חלונית סגורה בכל מסך השוואה. כשפותחים אותה ההבדלים נצבעים לפי סוג.</li>
</ul>
<h2>מה נעשה (בקצרה)</h2>
<p>שלושת הטקסטים עברו שלב הכנה (גרסה 1.0.0 של <code>protocols-prep</code>): איחוד מילים שנחתכו בסוף שורה, הפרדת שכבות (איטליקס, השלמות בסוגריים, הערות כוכבית), זיהוי פרוטוקולים והקדמות וגבולות פסקה עם רמת ביטחון, ושכבה מנורמלת לצורך השוואה. אחרי זה חושב יישור ברמת המילה בין כל זוג עדים, ומתוכו נגזרו התאמות בין פסקאות וקישורים בין פרוטוקולים.</p>
<h2>איך נעשה (טכני)</h2>
<ol>
<li><b>נרמול:</b> אותיות קטנות, ѣ→е, і→и, ѳ→ф, ѵ→и, הסרת ъ בסוף מילה אחרי עיצור, איחוד מרכאות ומקפים. הפיסוק נשאר סימנים נפרדים. השכבה המקורית נשמרת, וכל מילה מנורמלת ממופה למקורה.</li>
<li><b>יישור מילים:</b> כל עד מומר לרצף מילים מנורמלות לפי הסדר הקנוני (B3 מסודר לפי מספר B2). עוגנים הם רצפים של 4 מילים שמופיעים פעם אחת בלבד בכל טקסט. נבחרת שרשרת העוגנים הארוכה ביותר שאינה חוצה את עצמה, ובין העוגנים משתמשים ב-<code>difflib</code>. בקטעים שהוחלפו, מילים מתחברות לפי דמיון אותיות (לפחות 0.55) בתכנות דינמי.</li>
<li><b>סוגי הבדל:</b> זהה; הבדל אותיות גדולות/קטנות (k); הבדל אורתוגרפי כמו ѣ מול е (o); גרסת כתיב או צורה (דמיון 0.75 ומעלה, s); החלפת מילה (l); החלפת ביטוי שלא התחברה מילה למילה (r); השמטה (d) ותוספת (i); שינוי סדר, כשהקטע זהה כקבוצת מילים (m); וקטע שהוזז (v): רצף זהה של 6 מילים ומעלה שנמצא במקום אחר, כפי שמזהה סבב יישור שני על המילים שנותרו בלי התאמה. במפת הדמיון מילים שהוזזו נספרות כזהות. פיסוק מושווה בין מילים שמיושרות זו לצד זו. הסיווג חיצוני בלבד ואיננו ניתוח לשוני.</li>
<li><b>התאמת פסקאות:</b> קשר בין שתי פסקאות קיים כשיש ביניהן לפחות 3 מילים מקבילות ולפחות 30% ממילות אחת מהן. סוג הקשר: אחד לאחד, פיצול, איחוד או ארגון מחדש. קבוצה היא רכיב קשירות של קשרים בין שלושת העדים, והקבוצות מסודרות לפי B2.</li>
<li><b>קישורים בין פרוטוקולים:</b> מספר המילים המקבילות בין כל זוג פרוטוקולים. זה הבסיס של גרף התנועה והמפה.</li>
<li><b>ההקדמות:</b> הערת המתרגם של B2 ושל B3 ושתי ההקדמות של Sharapov מיושרות בזוגות (שישה זוגות), ללא התאמת פסקאות.</li>
</ol>
<h2>תמונת מצב</h2>
{{STATE}}
<h2>מגבלות ובעיות ידועות</h2>
<ul>
<li>ב-B2, בפרוטוקול 4, קטע של כ-270 מילים נמצא במקום אחר מאשר ב-B3 וב-SH, והוא מסומן כ«קטע שהוזז». יש לבדוק מול הסריקה אם זה מהדפוס עצמו או מסדר העמודים בתעתוק.</li>
<li>היישור הוא היוריסטי. קטע שהוזז בתוך פרוטוקול עשוי להיראות כהשמטה ותוספת. Sharapov נבדל מ-Boutmy בנוסח עצמו, כך שרק כ-63% ממילותיו זהות למילות B2, וחלק גדול מההבדלים מופיע כהחלפות ביטויים.</li>
<li>גבולות הפסקאות הם הערכה. ל-B2 ול-B3 יש בדיקה צולבת ביניהם, ול-Sharapov אין. רשימת הגבולות הלא ודאיים נמצאת במצב הבדיקה, ועדיין לא נבדקה על ידי סבטלנה.</li>
<li>ב-B2 הפרוטוקול ה-19 מודפס כ-"(20)", ויש שני "(20)" ברצף. האתר מציג אותו כפרוטוקול 19. כדאי לבדוק מול הסריקה (עמ׳ 56).</li>
<li>האיטליקס ב-B2 מסומן רק ב-10 קטעים, בניגוד ל-161 ב-B3. ייתכן שהסימון לא הושלם.</li>
<li>ההשלמות בסוגריים קיימות רק ב-B2 (כ-500). חלקן הושלמו מ-B3 וחלקן על ידי סבטלנה או בינה מלאכותית, ולא מסומן איזה.</li>
<li>סוגי ההבדל נקבעים לפי צורת המילים בלבד. ניתוח לשוני (מורפולוגיה, תחביר, רשימות מילים) עדיין לא נעשה.</li>
<li>שכבת הספר של De Michelis, והסריקות עצמן, אינן באתר.</li>
</ul>
<h2>איך ממשיכים</h2>
<ol>
<li><b>תיקונים:</b> סבטלנה מסמנת במצב הבדיקה ומייצאת CSV. התיקונים נכנסים לקובצי <code>overrides/</code> של <code>protocols-prep</code> (גבול פסקה: <code>split</code>/<code>join</code>; מקף: <code>join</code>/<code>keep_hyphen</code>).</li>
<li><b>בנייה מחדש:</b> <code>python build.py --test</code> בתיקיית <code>protocols-prep</code>, ואחריו <code>python3 tools/build_data.py ../protocols-prep/output assets/data.js</code> בשורש האתר.</li>
<li><b>סריקות:</b> אם יתווספו הסריקות, אפשר להריץ את שלב P2 (בדיקת הזחות) ולחזק את ביטחון הגבולות, ולהוסיף הפניה לעמוד בסריקה.</li>
<li><b>ניתוח סוגי הבדלים:</b> להוסיף רשימות מילים, ניתוח מורפולוגי (למשל pymorphy3) ותבניות תחביר, ולהפעיל אותם על רשימת ההבדלים. מקום ההרחבה הוא פונקציית הסיווג ב-<code>build_data.py</code>.</li>
<li><b>פרסום:</b> אתר סטטי. מעלים את כל תוכן החבילה לשורש המאגר (הקובץ <code>index.html</code> בשורש) ומפעילים GitHub Pages מהענף הראשי. המערכת הקודמת נמצאת בתיקייה <code>legacy/</code>. סמל המעבדה נטען מ-<code>assets/lab-logo.svg</code>, ובלעדיו מוצג שם כתוב. הסיסמה זהה לזו של המערכת הקודמת, והיא מנעול נוחות בלבד ולא אבטחה אמיתית.</li>
</ol>
<h2>מקורות וגרסאות</h2>
{{SOURCES}}
`,
en: `
<h2>About this site</h2>
<p>A platform for comparing three early Russian witnesses of the «Protocols of the Sages of Zion»: <b>Boutmy, 2nd edition</b> (B2), <b>Boutmy, 3rd edition</b> (B3) and <b>Sharapov, Moscow 1905</b> (SH). The texts are transcriptions corrected by Svetlana Natkovich and prepared for processing by Liat Bonen and Eliezer Baumgarten. <b>The site shows the text layer only.</b> No material from De Michelis's book is used; the two layers are deliberately kept apart.</p>
<p>The comparison works on three levels: (1) general structure, i.e. where each protocol went; (2) structure inside a protocol, i.e. how the paragraphs moved; (3) word-level variants inside parallel paragraphs.</p>
<h2>How to use</h2>
<ul>
<li><b>Reading & synopsis:</b> choose a base edition and read the whole edition in its order, with the parallel paragraphs of the other two witnesses beside it. Hide witnesses, switch between one protocol and the whole edition, toggle italics, completions and notes. In the other columns every difference from the base edition is highlighted; in the base column a word is highlighted only if it differs from all the other witnesses. Hovering over a word shows its counterpart; clicking opens a panel (highlight counterparts, note, OCR correction).</li>
<li><b>Protocol flow:</b> a graph of how the protocols moved between B3, B2 and SH. The scrambled order of B3 is clearly visible. Click a box to open its paragraphs.</li>
<li><b>Paragraphs in a protocol:</b> each paragraph is a box; lines show matches, splits, merges and regroupings.</li>
<li><b>Word changes:</b> two witnesses compared with the changes merged into the text: what was omitted, added or replaced. The introductions can also be compared with one another.</li>
<li><b>Search:</b> normalized or exact, with * as a wildcard. Results appear as parallel paragraphs; the word and its counterpart are highlighted in every witness. The concordance and the frequency table are closed by default.</li>
<li><b>Similarity map:</b> the share of identical words in every protocol. The summary of changes is closed by default.</li>
<li><b>List of differences:</b> a table of all differences between two witnesses, filterable by type, protocol and text, exportable to CSV. Clicking a row opens the comparison at that paragraph.</li>
<li><b>Notes and OCR corrections:</b> clicking a word on any screen opens a panel with its counterparts, where you can add a note or mark an OCR correction. Everything is kept in this browser and can be exported to CSV or JSON (the "Notes" tab).</li>
<li><b>Home and the previous system:</b> the home page offers quick comparisons and suggestions on where to look first. The "Previous system" button opens the system built on De Michelis's edition, which is included in the same package.</li>
<li><b>Links and quick navigation:</b> every paragraph in the reading view has a copy-link button, and the protocol strip above the text allows quick jumps. Search has keys for pre-reform letters.</li>
<li><b>Review:</b> mark paragraph boundaries and word joins the system was unsure about, and export CSV.</li>
<li><b>Types of differences:</b> a panel that is closed in every comparison screen. When open, differences are coloured by type.</li>
</ul>
<h2>What was done (short)</h2>
<p>The three texts went through a preparation stage (<code>protocols-prep</code> version 1.0.0): joining words broken at line ends, separating layers (italics, bracketed completions, asterisk notes), identifying protocols and introductions and paragraph boundaries with a confidence level, and a normalized layer for comparison. Then a word-level alignment was computed between each pair of witnesses, from which paragraph matches and protocol links were derived.</p>
<h2>How it was done (technical)</h2>
<ol>
<li><b>Normalization:</b> lower case, ѣ→е, і→и, ѳ→ф, ѵ→и, final ъ after a consonant removed, quotes and dashes unified. Punctuation stays as separate tokens. The original layer is kept and every normalized word maps back to it.</li>
<li><b>Word alignment:</b> each witness becomes a sequence of normalized words in canonical order (B3 is arranged by B2 number). Anchors are 4-word sequences occurring exactly once in each text. The longest non-crossing chain of anchors is kept and <code>difflib</code> is used between anchors. In replaced blocks words are paired by letter similarity (at least 0.55) with dynamic programming.</li>
<li><b>Difference types:</b> identical; case (k); orthographic, such as ѣ against е (o); spelling or form variant (similarity 0.75 or more, s); word substitution (l); phrase replacement that could not be paired word by word (r); omission (d) and addition (i); reordering, when the block is identical as a set of words (m); and moved passage (v): an identical stretch of 6 or more words found at a different place, detected by a second alignment pass over the words left unmatched. In the similarity map moved words count as identical. Punctuation is compared between neighbouring aligned words. The classification is by form only and is not linguistic analysis.</li>
<li><b>Paragraph matching:</b> two paragraphs are related when they share at least 3 aligned words and at least 30% of the words of one of them. Relation types: one to one, split, merge, regrouping. A group is a connected component of relations across the three witnesses; groups are ordered by B2.</li>
<li><b>Protocol links:</b> the number of parallel words between each pair of protocols. This drives the flow graph and the map.</li>
<li><b>Introductions:</b> the translator's notes of B2 and B3 and the two introductions of Sharapov are aligned in pairs (six pairs), without paragraph matching.</li>
</ol>
<h2>Current state</h2>
{{STATE}}
<h2>Limits and known issues</h2>
<ul>
<li>In B2, protocol 4, a block of about 270 words stands at a different place than in B3 and SH; it is marked as a «moved passage». It should be checked against the scan whether this is in the print itself or comes from the page order of the transcription.</li>
<li>The alignment is heuristic. A passage moved inside a protocol may appear as an omission plus an addition. Sharapov differs from Boutmy in the wording itself: only about 63% of its words are identical to B2, and much of the difference appears as phrase replacements.</li>
<li>Paragraph boundaries are an estimate. B2 and B3 are cross-checked against each other; Sharapov is not. The list of uncertain boundaries is in the review mode and has not yet been checked by Svetlana.</li>
<li>In B2 the 19th protocol is printed as "(20)", so "(20)" appears twice in a row. The site shows it as protocol 19. This should be checked against the scan (p. 56).</li>
<li>Italics are marked in only 10 spans of B2, against 161 in B3. The marking may be unfinished.</li>
<li>Bracketed completions exist only in B2 (about 500). Some were completed from B3 and some by Svetlana or by AI; the data does not say which.</li>
<li>Difference types are decided by word form only. Linguistic analysis (morphology, syntax, word lists) has not been done yet.</li>
<li>De Michelis's book layer and the scans themselves are not on the site.</li>
</ul>
<h2>How to continue</h2>
<ol>
<li><b>Corrections:</b> Svetlana marks items in review mode and exports CSV. Corrections go into the <code>overrides/</code> files of <code>protocols-prep</code> (paragraph boundary: <code>split</code>/<code>join</code>; hyphen: <code>join</code>/<code>keep_hyphen</code>).</li>
<li><b>Rebuild:</b> <code>python build.py --test</code> in <code>protocols-prep</code>, then <code>python3 tools/build_data.py ../protocols-prep/output assets/data.js</code> in the site root.</li>
<li><b>Scans:</b> if the scans are added, phase P2 (indent check) can strengthen boundary confidence, and links to the scanned page can be added.</li>
<li><b>Difference analysis:</b> add word lists, morphological analysis (for example pymorphy3) and syntax patterns, and run them over the list of differences. The place to extend is the classification function in <code>build_data.py</code>.</li>
<li><b>Publishing:</b> a static site. Upload the whole package to the repository root (<code>index.html</code> at the root) and enable GitHub Pages from the main branch. The previous system sits in <code>legacy/</code>. The lab logo is loaded from <code>assets/lab-logo.svg</code>; without it a written wordmark is shown. The password is the same as the previous system's and is a courtesy lock, not real security.</li>
</ol>
<h2>Sources and versions</h2>
{{SOURCES}}
`,
ru: `
<h2>Об этом сайте</h2>
<p>Платформа для сравнения трёх ранних русских редакций «Протоколов сионских мудрецов»: <b>Бутми, 2-е издание</b> (B2), <b>Бутми, 3-е издание</b> (B3) и <b>Шарапов, Москва 1905</b> (SH). Тексты — транскрипции, исправленные Светланой Наткович и подготовленные к обработке Лиат Бонен и Элиэзером Баумгартеном. <b>Сайт показывает только слой текстов.</b> Материалы книги Де Мишелиса не используются, слои разделены намеренно.</p>
<p>Сравнение идёт на трёх уровнях: (1) общая структура — куда переместился каждый протокол; (2) структура внутри протокола — как перемещались абзацы; (3) вариации на уровне слов внутри параллельных абзацев.</p>
<h2>Как пользоваться</h2>
<ul>
<li><b>Чтение и синопсис:</b> выберите базовое издание и читайте всё издание в его порядке, с параллельными абзацами двух других редакций рядом. Можно скрывать редакции, переключаться между одним протоколом и всем изданием, включать курсив, дополнения и примечания. В остальных колонках подсвечено каждое отличие от базового издания, а в базовой колонке слово подсвечено, только если оно отличается от всех остальных редакций. Наведение на слово показывает его параллель, щелчок открывает окно (подсветка параллелей, заметка, исправление OCR).</li>
<li><b>Движение протоколов:</b> граф перемещения протоколов между B3, B2 и SH. Перепутанный порядок B3 хорошо виден. Щелчок по блоку открывает его абзацы.</li>
<li><b>Абзацы в протоколе:</b> каждый абзац — блок, линии показывают соответствия, разделения, слияния и перегруппировки.</li>
<li><b>Изменения слов:</b> две редакции сравниваются с изменениями, вплетёнными в текст: что пропущено, добавлено и заменено. Предисловия можно сравнить друг с другом.</li>
<li><b>Поиск:</b> нормализованный или точный, * — любые символы. Результаты показаны как параллельные абзацы, слово и его параллель подсвечены во всех редакциях. Конкорданс и частота по умолчанию закрыты.</li>
<li><b>Карта сходства:</b> доля совпадающих слов в каждом протоколе. Сводка изменений по умолчанию закрыта.</li>
<li><b>Список различий:</b> таблица всех различий между двумя редакциями с фильтрами по типу, протоколу и тексту и экспортом в CSV. Щелчок по строке открывает сравнение в этом абзаце.</li>
<li><b>Заметки и исправления OCR:</b> щелчок по слову на любом экране открывает окно с его параллелями, где можно добавить заметку или отметить исправление OCR. Всё хранится в этом браузере и экспортируется в CSV или JSON (вкладка «Заметки»).</li>
<li><b>Главная и прежняя система:</b> главная страница предлагает быстрые сравнения и подсказки, с чего начать. Кнопка «Прежняя система» открывает систему, построенную на издании Де Мишелиса; она входит в тот же пакет.</li>
<li><b>Ссылки и быстрая навигация:</b> у каждого абзаца в режиме чтения есть кнопка копирования ссылки, а полоса протоколов над текстом позволяет быстро переходить. В поиске есть клавиши для дореформенных букв.</li>
<li><b>Проверка:</b> отметка границ абзацев и переносов, в которых система не была уверена, и экспорт в CSV.</li>
<li><b>Типы различий:</b> панель, закрытая на всех экранах сравнения. В открытом виде различия окрашены по типу.</li>
</ul>
<h2>Что сделано (кратко)</h2>
<p>Три текста прошли подготовку (<code>protocols-prep</code>, версия 1.0.0): склейка слов, разорванных на концах строк, разделение слоёв (курсив, дополнения в скобках, звёздочные примечания), выделение протоколов и предисловий, границы абзацев с уровнем уверенности и нормализованный слой для сравнения. Затем для каждой пары редакций вычислено пословное выравнивание, из которого получены соответствия абзацев и связи между протоколами.</p>
<h2>Как сделано (технически)</h2>
<ol>
<li><b>Нормализация:</b> нижний регистр, ѣ→е, і→и, ѳ→ф, ѵ→и, конечный ъ после согласной удаляется, кавычки и тире унифицируются. Пунктуация остаётся отдельными токенами. Исходный слой сохраняется, каждое нормализованное слово связано с оригиналом.</li>
<li><b>Выравнивание слов:</b> каждая редакция превращается в последовательность нормализованных слов в каноническом порядке (B3 расставлен по номерам B2). Якоря — последовательности из 4 слов, встречающиеся в каждом тексте ровно один раз. Берётся самая длинная непересекающаяся цепочка якорей, между якорями применяется <code>difflib</code>. В заменённых блоках слова сопоставляются по сходству букв (не менее 0,55) динамическим программированием.</li>
<li><b>Типы различий:</b> совпадение; регистр (k); орфография, например ѣ и е (o); вариант написания или формы (сходство 0,75 и выше, s); замена слова (l); замена оборота, не сопоставленная пословно (r); пропуск (d) и добавление (i); перестановка, если блок совпадает как набор слов (m); и перемещённый фрагмент (v): совпадающий отрезок из 6 и более слов, найденный в другом месте вторым проходом выравнивания по словам, оставшимся без пары. На карте сходства перемещённые слова считаются совпадающими. Пунктуация сравнивается между соседними выровненными словами. Классификация только по форме и не является лингвистическим анализом.</li>
<li><b>Соответствие абзацев:</b> два абзаца связаны, если у них не менее 3 общих выровненных слов и не менее 30% слов одного из них. Типы связи: один к одному, разделение, слияние, перегруппировка. Группа — компонента связности связей между тремя редакциями; группы упорядочены по B2.</li>
<li><b>Связи между протоколами:</b> число параллельных слов для каждой пары протоколов. На этом строятся граф и карта.</li>
<li><b>Предисловия:</b> примечание переводчика B2 и B3 и два предисловия Шарапова выровнены попарно (шесть пар), без сопоставления абзацев.</li>
</ol>
<h2>Текущее состояние</h2>
{{STATE}}
<h2>Ограничения и известные проблемы</h2>
<ul>
<li>В B2, протокол 4, блок примерно в 270 слов стоит не там, где в B3 и SH; он помечен как «перемещённый фрагмент». Нужно проверить по скану, это особенность печати или порядок страниц в транскрипции.</li>
<li>Выравнивание эвристическое. Фрагмент, перемещённый внутри протокола, может выглядеть как пропуск плюс добавление. Шарапов отличается от Бутми самим текстом: лишь около 63% его слов совпадают с B2, и значительная часть различий выглядит как замены оборотов.</li>
<li>Границы абзацев — оценка. B2 и B3 проверены друг по другу, Шарапов — нет. Список сомнительных границ находится в режиме проверки и пока не проверен Светланой.</li>
<li>В B2 19-й протокол напечатан как «(20)», так что «(20)» стоит дважды подряд. Сайт показывает его как протокол 19. Нужно проверить по скану (с. 56).</li>
<li>Курсив в B2 отмечен лишь в 10 фрагментах против 161 в B3. Возможно, разметка не завершена.</li>
<li>Дополнения в скобках есть только в B2 (около 500). Часть дополнена по B3, часть Светланой или ИИ; данные не указывают, что именно.</li>
<li>Тип различия определяется только по форме слов. Лингвистический анализ (морфология, синтаксис, списки слов) пока не проводился.</li>
<li>Слой книги Де Мишелиса и сами сканы на сайте отсутствуют.</li>
</ul>
<h2>Как продолжать</h2>
<ol>
<li><b>Исправления:</b> Светлана отмечает пункты в режиме проверки и экспортирует CSV. Исправления вносятся в файлы <code>overrides/</code> проекта <code>protocols-prep</code> (граница абзаца: <code>split</code>/<code>join</code>; дефис: <code>join</code>/<code>keep_hyphen</code>).</li>
<li><b>Пересборка:</b> <code>python build.py --test</code> в <code>protocols-prep</code>, затем <code>python3 tools/build_data.py ../protocols-prep/output assets/data.js</code> в корне сайта.</li>
<li><b>Сканы:</b> если добавить сканы, этап P2 (проверка отступов) повысит уверенность в границах, а также можно добавить ссылки на страницы сканов.</li>
<li><b>Анализ различий:</b> добавить списки слов, морфологический анализ (например, pymorphy3) и синтаксические шаблоны и применить их к списку различий. Место расширения — функция классификации в <code>build_data.py</code>.</li>
<li><b>Публикация:</b> статический сайт. Загрузите весь пакет в корень репозитория (<code>index.html</code> в корне) и включите GitHub Pages из основной ветки. Прежняя система находится в <code>legacy/</code>. Логотип лаборатории загружается из <code>assets/lab-logo.svg</code>; без него показывается текстовый знак. Пароль тот же, что и у прежней системы; это удобный замок, а не настоящая защита.</li>
</ol>
<h2>Источники и версии</h2>
{{SOURCES}}
`};
