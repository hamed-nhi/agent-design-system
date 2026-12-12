# راهنمای استفاده و پذیرش ایجنت دیزاین‌سیستم (v1.1 · Schema v4)

## ایجنت چه مسئله‌ای را حل می‌کند؟

این ایجنت **Product Brief و تصمیم‌های مدیر محصول** را به یک کتابخانهٔ رابط کاربری قابل اجرا و اعتبارسنجی‌شده تبدیل می‌کند. ابتدا نیازهای مشترک رابط و تعارض‌های میان اسناد را استخراج می‌کند، دربارهٔ تصمیم‌های باز با مدیر محصول مصاحبه می‌کند و برنامهٔ نسخهٔ ۴ (`ds-plan.json` و `ds-plan.md`) را می‌نویسد. پس از تأیید صریح مدیر محصول، روی پایهٔ **نصر** تم (`light` / `dark` / `dual`) و الگوهای عمومی را پیاده می‌کند، در گالری Next.js نمایش می‌دهد و پس از قبولی در ۶ گیت فنی و دسترس‌پذیری، بستهٔ ZIP نسخه‌دار را همراه با قرارداد مصرف به ایجنت UI/UX تحویل می‌دهد.

---

## چه ورودی‌هایی به ایجنت بدهیم؟

| ورودی | نیاز | محتوای مورد انتظار |
| --- | --- | --- |
| **Product Brief** | ورودی اصلی | نام محصول، مسئله و هدف، کاربران و نقش‌ها، ۳ تا ۵ کار اصلی، کانال و دستگاه هدف، زبان/جهت، محدودیت‌های برند و دسترس‌پذیری و نتیجهٔ مطلوب. |
| **پاسخ‌های مصاحبهٔ مدیر محصول** | بستن تصمیم‌های باز | بر پایهٔ **ممیزی سه‌بخشی اسناد** (قطعی‌شده / غایب / مبهم یا متعارض) و **۸ محور Step A** شامل حالت تم (`light`/`dark`/`dual` و محیط نوری هر نقش)، پالت/دارایی‌های برند، اولویت موبایل/دسکتاپ هر نقش، پوسته، تراکم، لحن بصری، تایپوگرافی/اسکریپت و الگوهای Tier 2/مالکیت دیزاین‌سیستم. |
| **تأیید صریح برنامه** | پیش از ورود به فاز ساخت | تأیید نسخهٔ دقیق `ds-plan.json` (شامل کد رنگ‌های هگز هر تم فعال، Tierها و حل تعارض‌ها) که با زمان و هش SHA-256 ثبت می‌شود. |
| **PRD، سند شناخت، Backlog یا راهنمای برند** | تکمیلی | ایجنت هر تناقض مؤثر بر UI میان این اسناد را در `conflicts` ثبت می‌کند و پیش از نهایی‌کردن برنامه از مدیر محصول تعیین تکلیف می‌خواهد. |

الگوی پیشنهادی بریف برای شروع:

```markdown
# نام محصول
مسئله و هدف:
مخاطبان و نقش‌ها:
سه تا پنج کاری که کاربر باید انجام دهد:
وب/موبایل، زبان و جهت:
محدودیت‌های برند، تم، دسترس‌پذیری و داده:
حالت‌ها یا سناریوهای مهم برای بازبینی در گالری:
تصمیم‌های قطعی و مواردی که هنوز باز هستند:
```

نمونه‌های کامل و ثبت‌شده در مخزن:
- [بریف تأمین اجتماعی](../examples/social-insurance-pm/product-brief.md)
- [بریف مدیریت حوادث شبکه برق](../examples/power-grid/product-brief.md) و [سند شناخت آن](../examples/power-grid/discovery.md)

---

## گردش کار و دلیل هر مرحله

| مرحله | کار ایجنت یا ابزار | هدف |
| --- | --- | --- |
| ۱. کفایت ورودی | بررسی بریف؛ طرح ۱ تا ۲ سؤال کوتاه در صورت ابهام در دامنه یا کاربران | ردیابی مستقیم برنامه به نیاز واقعی |
| ۲. ممیزی سه‌بخشی و مصاحبهٔ دومرحله‌ای | **ممیزی سه‌بخشی اسناد** (قطعی‌شده / غایب / متعارض)، سپس **Step A** (پرسش ۸ محور باز با گزینه‌های بی‌طرف، از جمله تم روشن/تیره/دوگانه و اولویت موبایل/دسکتاپ هر نقش) و **Step B** (رفع تک‌سؤالی ابهام‌ها، `conflicts` و ثبت موارد تفویض‌شده) | اطمینان از اینکه هیچ تصمیم غایبی حدس زده نمی‌شود و هیچ پاسخی بی‌اثر نمی‌ماند |
| ۳. تطبیق با کاتالوگ | خواندن [nasr-catalog.md](../catalog/nasr-catalog.md)، [قواعد مصرف](../catalog/nasr-usage-notes.json) و سپس Props/توکن‌های مرتبط | جلوگیری از بازسازی اجزای موجود و API خیالی |
| ۴. تولید برنامهٔ نسخهٔ ۴ | نوشتن `ds-plan.json` (`schemaVersion: 4`, `approval.status: "pending"`) و اجرای `scripts/render-ds-plan.mjs` | تولید خودکار جدول کد رنگ‌های هگز هر تم، ماتریس پوشش نیازها و اصول طراحی در `ds-plan.md` |
| ۵. تأیید و قفل هش | اجرای `scripts/approve-ds-plan.mjs` پس از تأیید صریح مدیر محصول | تضمین تطابق دقیق نسخهٔ ساخته‌شده با نسخهٔ تأییدشده |
| ۶. تألیف و مونتاژ | نوشتن `authored/patterns/` (API عمومی)، `authored/showcases.tsx`، `ds-contract.json`، `USAGE.md` و `decisions-log.md` و اجرای `scripts/build-ds-gallery.mjs` | جداسازی منطق محصول از الگوهای قابل استفادهٔ مجدد |
| ۷. اعتبارسنجی ۶ گیتی و تحویل | اجرای `scripts/verify-ds-gallery.mjs` و سپس `scripts/package-design-system.mjs` (که `verify-consumer-handoff.mjs` را نیز اجرا می‌کند) | تضمین کیفیت بیلد، موبایل `390px`، RTL، کنتراست، Lint و قابلیت مصرف مستقل |

مسیرهای تصمیم شامل `reuse`، `theme-and-extend` (پشتیبان کامل `light`، `dark` و `dual` با `themeOverrides` و `darkThemeOverrides`) و `build-new` هستند. سازندهٔ گالری فعلی برای `reuse` و `theme-and-extend` روی کاتالوگ نصر پیاده‌سازی شده است.

---

## خروجی‌های تحویل

| خروجی | محتوا و کاربرد |
| --- | --- |
| `ds-plan.md` و `ds-plan.json` | برنامهٔ خواندنی و ماشین‌خوان (Schema v4) شامل نیازها، `conflicts`، اصول طراحی، جدول هگز تم‌ها، `coverageMatrix` و هش تأیید. |
| گالری در `/` و `/gallery` | ۵ بخش استاندارد: اصول و هویت، پایه‌ها و توکن‌ها (بخش فنی بازشونده)، اجزای پایه و پوستهٔ واحد `AppShell`، الگوها (با همهٔ حالت‌ها و پیش‌نمایش `390px`) و راهنمای مصرف (با قواعد پایه + قواعد غیرتکراری محصول). |
| `design-system/` | سورس مستقل React/TS، اجزای نصر، CSS Modules، `theme-overrides.css`، `custom-overrides.css`، `tokens.dtcg.json`، فونت، آیکون و `patterns/`. |
| `nasr-app/` | پروژهٔ اجرایی Next.js شامل گالری و قالب مرجع (`/starter` برای ورود آموزشی، داشبورد، کاربران، نقش‌ها و خروج). |
| `ds-contract.json` | قرارداد ماشینی نصب، alias، وابستگی‌ها، ترتیب CSS (`@/design-system/styles/index.css`)، `tokenExportFile`، `customOverridesFile`، exportها و حالت‌ها. |
| `USAGE.md` و `decisions-log.md` | راهنمای عملی مصرف، نصب با `install-design-system.mjs` و ثبت تصمیم‌ها و منابع آن‌ها. |
| `verification.json` | گزارش وضعیت (`READY` یا `INCOMPLETE`)، نتیجهٔ هر ۶ گیت، نسبت‌های کنتراست، خروجی `axe-core`، اندازه‌گیری `390px` و هش سورس. |
| `exports/<archiveId>-ds.zip` | آرشیو نسخه‌دار؛ اگر `runId` با `projectSlug` شروع شود، پیشوند پروژه تکرار نمی‌شود (مثلاً `power-grid-plan-v1-ds.zip` و `social-insurance-pm-v11-ds.zip`). |

---

## نقشهٔ فنی ابزارها

| مسیر | مسئولیت فنی |
| --- | --- |
| [docs/design-system-agent-prompt.md](design-system-agent-prompt.md) | پرامپت سیستمی مرجع، قواعد لحن فارسی، حذف تکرار راهنمای مصرف و استانداردهای RTL/موبایل |
| [schemas/ds-plan.schema.json](../schemas/ds-plan.schema.json) و [schemas/ds-contract.schema.json](../schemas/ds-contract.schema.json) | قراردادهای JSON نسخهٔ ۴ (اعتبارسنجی با AJV 2020) |
| [scripts/render-ds-plan.mjs](../scripts/render-ds-plan.mjs) | تولید/به‌روزرسانی خودکار جدول کد رنگ‌های هگز هر تم، ماتریس پوشش و اصول طراحی در `ds-plan.md` |
| [scripts/approve-ds-plan.mjs](../scripts/approve-ds-plan.mjs) و [scripts/ds-run.mjs](../scripts/ds-run.mjs) | اعتبارسنجی ساختار، رد کردن برنامه‌های دارای تعارضِ بدون `resolution` (در `conflicts`) و ثبت زمان و هش SHA-256 برنامه |
| [scripts/build-ds-gallery.mjs](../scripts/build-ds-gallery.mjs) و [scripts/dtcg-export.mjs](../scripts/dtcg-export.mjs) | مونتاژ گالری، تولید `theme-overrides.css` و `tokens.dtcg.json` و افزودن `custom-overrides.css` به `styles/index.css` |
| [scripts/verify-ds-gallery.mjs](../scripts/verify-ds-gallery.mjs) | بررسی ۶ گیت: `visibleContent` (شامل مرز تک‌تک کنترل‌های تعاملی در `390px`)، `shellPagination` (فلش بیرونی RTL)، `contrast` (AA در هر تم)، `lint` (`eslint --max-warnings=0` و نبود رنگ ثابت/جهت فیزیکی)، `accessibility` (`axe-core` WCAG 2.1 AA) و `sourceIntegrity` |
| [scripts/package-design-system.mjs](../scripts/package-design-system.mjs) و [scripts/verify-consumer-handoff.mjs](../scripts/verify-consumer-handoff.mjs) | بسته‌بندی ایمن بدون تکرار پیشوند پروژه و آزمون نصب/بیلد/رندر مستقل روی همان بایت‌های ZIP |
| [scripts/install-design-system.mjs](../scripts/install-design-system.mjs) | نصب و به‌روزرسانی `design-system/` در پروژهٔ مصرف‌کننده با حفظ فایل `custom-overrides.css` |

---

## نصب و مصرف مستقل بستهٔ ZIP

پس از استخراج آرشیو ZIP:

1. **اجرای محلی گالری و قالب مرجع:**

   ```powershell
   Set-Location .\nasr-app
   npm.cmd ci --prefer-offline --no-audit --no-fund
   npm.cmd run build
   npm.cmd run start -- --hostname 127.0.0.1 --port 3060
   ```

   مسیرها: [گالری](http://127.0.0.1:3060/gallery) · [قالب مرجع](http://127.0.0.1:3060/starter)

2. **نصب یا به‌روزرسانی در پروژهٔ مصرف‌کننده:**

   ```powershell
   node install-design-system.mjs ./design-system <consumer-project>
   ```

   در نسخهٔ ۴ کافی است فقط یک‌بار `@/design-system/styles/index.css` را در layout وارد کنید؛ این فایل به ترتیب `theme-overrides.css` (در صورت وجود) و `custom-overrides.css` را بارگذاری می‌کند. فایل `custom-overrides.css` مصرف‌کننده در به‌روزرسانی‌های بعدی دست‌نخورده باقی می‌ماند.

---

## چک‌لیست پذیرش نمونه‌های مرجع

### الف) نمونهٔ مدیریت حوادث شبکه برق (`dual` theme)
اسناد مرجع: [برنامهٔ خواندنی](../examples/power-grid/ds-plan.md) · [برنامهٔ JSON](../examples/power-grid/ds-plan.json) · [الگوها](../examples/power-grid/authored/showcases.tsx) · [راهنمای مصرف](../examples/power-grid/USAGE.md)

| بررسی | نتیجهٔ مورد انتظار |
| --- | --- |
| تم دوگانه و کنتراست | دکمه‌های `حالت روشن` / `حالت تیره` در بالای گالری فعال‌اند و همهٔ جفت‌رنگ‌های هر دو تم حداقل ۴٫۵:۱ دارند. دکمه‌های غیرفعال در تم تیره خوانا هستند. |
| نمای موبایل `390px` | هیچ سرریز افقی در صفحه یا در کنترل‌های تعاملی `[data-ds-showcase]` دیده نمی‌شود. جست‌وجو و فیلترهای `SearchableQueue` بدون بیرون‌زدگی یا فاصلهٔ عمودی اضافه می‌نشینند و زیر `640px` قاب تودرتو حذف می‌شود. |
| نمونه‌های تایپوگرافی و BiDi | شناسه‌های LTR مانند `FD-204-N` و زمان `۰۱:۲۳:۴۵` دقیقاً زیر برچسب فارسی خود تراز می‌شوند. |
| قفل ایمنی و زمان نامعلوم | `BlockedAction` قفل گروهی و اکیپ‌های مانع را با متن و نشان وضعیت نمایش می‌دهد؛ `AvailabilityCard` زمان نامعلوم را بدون عدد ساختگی اعلام می‌کند. |
| Lint و بسته‌بندی | `eslint --max-warnings=0` با ۰ خطا و ۰ اخطار قبول می‌شود، ZIP با نام `power-grid-plan-v1-ds.zip` (بدون تکرار پیشوند) ساخته می‌شود و `verify-consumer-handoff.mjs` وضعیت `PASS` دارد. |

### ب) نمونهٔ تأمین اجتماعی (`light` theme · ۷ الگو)
اسناد مرجع: [برنامهٔ خواندنی](../examples/social-insurance-pm/ds-plan.md) · [برنامهٔ JSON](../examples/social-insurance-pm/ds-plan.json) · [قرارداد مصرف](../examples/social-insurance-pm/ds-contract.json) · [راهنمای مصرف](../examples/social-insurance-pm/USAGE.md)

| بررسی | نتیجهٔ مورد انتظار |
| --- | --- |
| اصول و راهنمای مصرف | ۴ اصل با عنوان کوتاه و فعل جمع محترمانه در بخش اول؛ قواعد محصول بدون تکرار قواعد پایه در بخش پنجم. |
| ۷ الگوی تعاملی | `RecordTable`، `PrefillReviewForm`، `AttachmentChecklist`، `StatusTimeline`، `SearchableQueue`، `RecordDetails` و `DualNoteComposer` همگی با حالت‌های مصوب نمایش داده می‌شوند. |
| تفکیک یادداشت داخلی | در `DualNoteComposer` متن ارسالی به بیمه‌شده از یادداشت داخلی با نشانه، سطح متمایز و متن صریح مخاطب جدا است. |
| RTL و Pagination | `صفحه قبل` فلش راست‌گرد در لبهٔ بیرونی راست و `صفحه بعد` فلش چپ‌گرد در لبهٔ بیرونی چپ دارد. شماره‌گذاری مراحل با اعداد فارسی (`data-ds-step-number` + `bdi`) انجام می‌شود. |
| Lint و بسته‌بندی | هر ۶ گیت در `verify-ds-gallery.mjs` با ۰ خطا و ۰ اخطار Lint قبول می‌شوند و `social-insurance-pm-v11-ds.zip` در آزمون مستقل `PASS` می‌گیرد. |
