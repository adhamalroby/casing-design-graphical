# Casing Design - Graphical Method - Desktop app (Windows .exe)

تطبيق ديسكتوب لتصميم الـ casing بالطريقة البيانية (Lecture 7): collapse و burst و tension، وضع **Single / Multi / Auto**، وكل الديزاينات مرتبة من الأخف للأتقل (Design 1 = الأخف) مع رسمة البئر وخطوط الـ burst والـ collapse. نفس هيكل مشروع Casing Design Calculator v13 (Electron + GitHub Actions).

## 1) التجربة على جهازك (اختياري)
1. نزّل Node.js (LTS) من https://nodejs.org وثبّته.
2. افتح الـ Terminal داخل الفولدر:
   ```
   npm install
   npm run prepare-vendor
   npm start
   ```
   (`prepare-vendor` بينسخ قارئ الـ PDF وقارئ Excel وقارئ الصور OCR جوه التطبيق عشان يشتغلوا من غير إنترنت.)

## 2) عمل ملف الـ .exe على جهازك
```
npm install
npm run dist
```
هتلاقي في `dist/`:
- `CasingDesignGraphical-Setup-1.0.0.exe` : ملف تثبيت.
- `CasingDesignGraphical-Portable-1.0.0.exe` : نسخة تشتغل مباشرة من غير تثبيت.

## 3) عمل الـ .exe على GitHub (من غير ما تثبّت حاجة)
1. اعمل Repository جديد على https://github.com (مثلاً `casing-design-graphical-desktop`).
2. ارفع كل محتوى الفولدر (لازم فولدر `.github` يترفع كمان):
   ```
   git init
   git add .
   git commit -m "Casing Design - Graphical Method"
   git branch -M main
   git remote add origin https://github.com/USERNAME/casing-design-graphical-desktop.git
   git push -u origin main
   ```
3. افتح تبويب **Actions**: البناء بيبدأ لوحده بعد كل push (حوالي 5 إلى 10 دقايق).
4. افتح آخر Run ونزّل من **Artifacts** الملف `CasingDesignGraphical-windows` (جواه الـ Installer والـ Portable).
5. لو عايز الـ .exe في صفحة **Releases**:
   ```
   git tag v1.0.0
   git push origin v1.0.0
   ```

> ويندوز ممكن يطلّع تحذير **SmartScreen** لأن الملف مش موقّع. اضغط More info ثم Run anyway.

## 4) تحديث الحاسبة بعد كده
استبدل `app/index.html` بالنسخة الجديدة وارفع (push). غيّر `version` في `package.json` لو عايز.

## 5) الموقع أونلاين على GitHub Pages
1. اعمل **New repository** جديد على GitHub باسم `casing-design-graphical` واختار **Public** (الـ Pages المجاني مش بيشتغل على Private).
2. ارفع كل محتوى الفولدر ده (**Add file > Upload files**). لو فولدر `.github` مش ظاهر عندك (مخفي في ويندوز) اعمله بإيدك: **Add file > Create new file** واكتب الاسم `.github/workflows/pages.yml` والصق الكود الموجود في الملف ده.
3. من **Settings > Pages** اختار **Source = GitHub Actions** (مرة واحدة).
4. من تبويب **Actions** شغّل **Deploy website** (Run workflow) أو اعمل أي commit. لما تظهر علامة ✅ الموقع يشتغل على: `https://USERNAME.github.io/casing-design-graphical/`
- الـ workflow `pages.yml` بينشر `app/index.html` كموقع. و `build-windows.yml` بيبني الـ .exe (الاتنين بيشتغلوا على نفس الريبو).

## الميزات
### Auto mode + فلتر الجريدات (Final design)
- Auto بيجرّب كل الـ grades والأوزان ويعرض **كل** الديزاينات اللي بتعدّي collapse وburst وtension، من الأخف للأتقل، وحتى لو ديزاينين بنفس الوزن الاتنين بيظهروا (عليهم علامة "= #1").
- في كارت **Final design** فوق اختيار الديزاين فيه زرار لكل جريد مستخدم (جنبه عدد الديزاينات اللي بتستخدمه). اضغط على جريد عشان تشيله: كل الديزاينات اللي بتستخدمه بتختفي والباقي يفضل مترتب من الأخف. اضغط تاني يرجع. زرار **All grades** يرجّع الكل.
- اختار الديزاين من القايمة أو بأزرار Previous / Next / Lightest أو أسهم الكيبورد. نفس الاختيار بيظهر في Tension Check وAll Designs.
- في الكارت الشمال كمان فلتر بالجريد والوزن (Auto) أو اختيار الأوزان المسموحة (Multi).

### + Add data
من زرار **+ Add data** (في صفحة Design وصفحة API Data) تضيف casings مش موجودة في جدول API (مقاسات أو أوزان أو جريدات جديدة):
- **Type it**: تكتب الصف يدوي (OD، الوزن، الجريد، collapse، pipe body yield، وقيم الـ burst والـ joint اللي معاك).
- **Excel / CSV**: ملف فيه صف لكل casing (حمّل الـ template من الزرار).
- **PDF / image**: قراءة جدول من PDF أو صورة. *On this device* (من غير مفتاح): بيقرأ نص الـ PDF والصور والـ PDF الممسوح بالـ OCR أوفلاين، ودقته أقل فراجع كل صف. *Claude (API key)*: بمفتاحك الخاص (بيتخزن مشفّر بحساب ويندوز).
- **Paste table**: الصق صفوف منسوخة من Excel.
- بتشوف الصفوف في قايمة المراجعة قبل الحفظ. الصف اللي له نفس المقاس والوزن والجريد بيستبدل الصف الأصلي. البيانات بتتحفظ على جهازك، وتقدر تمسحها من **Your saved rows**.

## ملفات الإكسل
فولدر `excel/` فيه نسخة MULTI ونسخة AUTO من برنامج الإكسل، و `InputLocks.bas` (ماكرو اختياري).

---

## English summary
Electron wrapper (`app/index.html`) for the graphical-method casing calculator.
- Run: `npm install && npm run prepare-vendor && npm start`
- Build: `npm run dist` -> `dist/*.exe` (NSIS installer + portable)
- GitHub: push the folder (with `.github/`); the **Build Windows app** workflow builds the `.exe` and uploads it as an artifact; push a tag such as `v1.0.0` to create a release.
- Auto mode lists every passing design (ties included), lightest first. The Final design card has a grade filter: remove a grade and every design that uses it disappears, the rest stays ranked.
- **+ Add data**: type a row, import Excel / CSV, paste a table, or read a PDF / image (offline PDF.js + Tesseract OCR bundled by `scripts/prepare-vendor.js`, or your own Claude API key stored with Windows DPAPI). Rows are reviewed before saving and kept on the device.
- The build is unsigned, so Windows SmartScreen may warn on first run.
