# منصة أسبوع التقنية IEEE (IEEE Tech Week Platform)

## هيكل المشروع
- `index.html`: الهيكل الأساسي النظيف للموقع (خالي من البيانات الثابتة أو صور Base64).
- `data/site-content.js`: **ملف التحكم المركزي بالمحتوى** (النصوص، الأزرار، الأيام، الجلسات، المتحدثون، والتسجيل).
- `css/theme.css`: ملف الهوية البصرية والتصميم الزجاجي المتجاوب.
- `js/engine.js`: المحرك البرمجي لربط البيانات، تبويبات الأيام، التقويم، نموذج التسجيل، والعد التنازلي.
- `js/admin-mode.js`: وضع المشرف التفاعلي (`?admin=true`) لتعديل الأزرار وإضافة الأيام والجلسات بصرياً وتصدير ملف البيانات.
- `assets/images/speakers/`: مجلد صور المتحدثين بصيغة WebP مع صورة افتراضية (`default-avatar.svg`).

## طريقة التعديل والإدارة
1. **التعديل المباشر عبر الكود:** افتح `data/site-content.js` وعدّل النصوص أو أضف أياماً وجلسات في مصفوفة `schedule.days`.
2. **التعديل البصري للمشرفين:** افتح `index.html?admin=true` في المتصفح، أجرِ التعديلات المطلوبة من اللوحة العائمة، ثم اضغط **"نسخ site-content.js"** واستبدل محتوى ملف `data/site-content.js`.

---
## ملاحظات النسخة المحصّنة
- **التسجيل:** عيّن `registration.endpoint` (رابط https يستقبل POST JSON مثل Formspree) أو `registration.externalFormUrl` (Google Forms). عند غياب الاثنين يظهر "سيتم فتح التسجيل قريباً" ولا تُحفظ أي بيانات محلياً.
- **الأمان:** كل النصوص تُهرَّب (`esc`) وكل الروابط تُفحص (`safeUrl`)، مع CSP في `index.html`. اضبط `frame-ancestors` من ترويسة الخادم.
- **وضع المشرف:** `?admin=true` فقط؛ المسودة لا تُطبّق على الزوار.
- **قبل النشر:** ضع الصور في `assets/images/` (og-cover, speakers/gamal.webp, default-avatar.svg) واجعل `ogImage` رابطاً مطلقاً. افتح Console لرؤية تحذيرات فحص البيانات.

## النشر على GitHub Pages
1. أنشئ مستودعاً عاماً جديداً، ثم Add file > Upload files، واسحب **محتويات** المجلد (لا الملف المضغوط).
2. Settings > Pages > Source: Deploy from a branch > main / (root) > Save.
3. بعد دقيقة يظهر الموقع على `https://USERNAME.github.io/REPO/`.
4. ضع هذا الرابط في `ogImage` داخل `data/site-content.js`.
5. وضع المشرف: أضف `?admin=true` إلى الرابط.

## تفعيل التسجيل
- الأسهل: أنشئ Google Form وضع رابطه في `registration.externalFormUrl`.
- أو أنشئ نموذجاً في formspree.io وضع رابطه (https://formspree.io/f/xxxx) في `registration.endpoint`.
