# ایجنت دیزاین‌سیستم (Design System Agent)

این مخزن یک **ایجنت دیزاین‌سیستم قابل اجرا (نسخهٔ ۱.۱ · Schema v4)** است که از **Product Brief** و **مصاحبهٔ مدیر محصول**، یک برنامهٔ طراحی قابل ردیابی، گالری تعاملی Next.js، کتابخانهٔ مستقل کامپوننت‌های RTL و پروژهٔ مرجع **نصر** را تولید، اعتبارسنجی و در قالب یک بستهٔ ZIP نسخه‌دار برای ایجنت UI/UX تحویل می‌دهد.

برای شروع سریع، منطق هر مرحله، نحوهٔ باز کردن ZIP و چک‌لیست پذیرش، [راهنمای استفاده و پذیرش](docs/USAGE-AND-ACCEPTANCE.md) را ببینید.

---

## قابلیت‌های کلیدی (v1.1)

- **پشتیبانی کامل از سه حالت تم (`light` / `dark` / `dual`):** تولید `theme-overrides.css` و `tokens.dtcg.json` (فرمت DTCG)، تعویض زندهٔ تم در گالری، و سنجش خودکار کنتراست (WCAG AA) و دسترس‌پذیری (`axe-core`) برای هر تم فعال.
- **پکیج کامل نصر و RTL بومی:** ۳۴ کامپوننت React/TypeScript با فونت `IRANSansX`، تقویم شمسی (`jalaali-js`)، جهت‌یابی صحیح فلش‌های Pagination در RTL (`→ صفحه قبل` و `صفحه بعد ←`) و ایزوله‌سازی BiDi مقادیر LTR/عددی.
- **گالری پنج‌بخشی استاندارد:**
  1. اصول طراحی و هویت محصول (`principles`) با نسخهٔ کوتاه و وضعیت/تاریخ تأیید
  2. پایه‌ها و توکن‌ها (`foundation`) شامل رنگ، تایپوگرافی، مقیاس فاصله/گردی/سایه/شبکه و بخش بازشوندهٔ مشخصات فنی و کنتراست
  3. اجزای پایه (`primitives`) و پوستهٔ واحد `AppShell` منطبق بر `discoverySummary.appShell`
  4. الگوهای محصول (`patterns`) با حالت‌های `default`، `loading`، `empty` و `error`، نمای مقایسه کنار هم و پیش‌نمایش موبایل (`390px`)
  5. راهنمای مصرف (`guidelines`) شامل قواعد پایه و قواعد غیرتکراری محصول با لحن جمع محترمانه
- **۶ گیت خودکار اعتبارسنجی در `verify-ds-gallery.mjs`:**
  - `visibleContent`: محتوای واقعی همهٔ حالت‌ها و عدم سرریز افقی صفحه و تک‌تک کنترل‌های تعاملی در عرض `390px`
  - `shellPagination`: صحت ساختار `AppShell` و جهت/جایگاه بیرونی فلش‌های Pagination در RTL
  - `contrast`: نسبت کنتراست حداقل ۴٫۵:۱ برای متن/پس‌زمینه در هر تم فعال
  - `lint`: نبود رنگ ثابت و جهت فیزیکی در `authored/` و اجرای `eslint --max-warnings=0` (۰ خطا، ۰ اخطار)
  - `accessibility`: صفر خطای WCAG 2.1 AA در `axe-core` در عرض‌های `1440px`، `1024px` و `390px`
  - `sourceIntegrity`: تطبیق هش SHA-256 سورس گالری با گزارش `READY`
- **بسته‌بندی ایمن و آزمون مصرف مستقل:** `package-design-system.mjs` نام آرشیو را بدون تکرار پیشوند پروژه می‌سازد (`exports/<run-id>-ds.zip`) و پیش از انتشار، بسته را در یک پروژهٔ Next.js مستقل با `verify-consumer-handoff.mjs` می‌سازد و رندر می‌کند.

---

## نمونه‌های مرجع در مخزن

| نمونه | تم | الگوها | کاربرد مرجع |
| --- | --- | --- | --- |
| [مدیریت حوادث شبکه برق (`examples/power-grid/`)](examples/power-grid/) | دوگانه (`dual`) | `SearchableQueue`، `StatusTimeline`، `BlockedAction`، `AvailabilityCard` | الگوی اصلی دوتمی، قفل ایمنی، زمان نامعلوم و پیش‌نمایش موبایل `390px` |
| [خدمات بیمه‌شده و میز کار کارشناس تأمین اجتماعی (`examples/social-insurance-pm/`)](examples/social-insurance-pm/) | روشن (`light`) | `RecordTable`، `PrefillReviewForm`، `AttachmentChecklist`، `StatusTimeline`، `SearchableQueue`، `RecordDetails`، `DualNoteComposer` | الگوی کامل ۷ الگویی با فرم پیش‌پرشده، چک‌لیست مدارک و تفکیک یادداشت داخلی |

---

## ساختار مخزن

| مسیر | مسئولیت |
| --- | --- |
| [docs/design-system-agent-prompt.md](docs/design-system-agent-prompt.md) | پرامپت سیستمی ایجنت: مصاحبهٔ دومرحله‌ای، Schema v4، لحن فارسی، قواعد RTL/موبایل و گیت آمادگی |
| [docs/USAGE-AND-ACCEPTANCE.md](docs/USAGE-AND-ACCEPTANCE.md) | راهنمای فارسی استفاده، معماری بسته و چک‌لیست پذیرش |
| [Design_System/nasr/](Design_System/nasr/) | کتابخانهٔ کامپوننت‌های نصر، استایل‌ها، آیکون‌ها و فونت `IRANSansX` |
| [catalog/](catalog/) | کاتالوگ تولیدشدهٔ Props، توکن‌ها و قواعد مصرف ([nasr-catalog.md](catalog/nasr-catalog.md)) |
| [schemas/](schemas/) | اسکیماهای JSON نسخهٔ ۴ برای [برنامه](schemas/ds-plan.schema.json) و [قرارداد مصرف](schemas/ds-contract.schema.json) |
| [scripts/](scripts/) | ابزارهای فهرست‌سازی کاتالوگ، رندر برنامه، ثبت تأیید، ساخت گالری، اعتبارسنجی ۶ گیتی، بسته‌بندی و نصب |
| [templates/](templates/) | پایهٔ Next.js ([templates/next-app/](templates/next-app/))، اپ مرجع IAM نصر ([templates/nasr-demo/](templates/nasr-demo/)) و گالری ([templates/ds-gallery/](templates/ds-gallery/)) |
| [examples/](examples/) | ورودی‌ها، برنامه‌های تأییدشده، قراردادها و سورس الگوهای نمونه |
| `generated/` و `exports/` | خروجی اجراها و فایل‌های ZIP (در `.gitignore` قرار دارند) |

---

## گردش کار کلی

1. **فاز ۱ (`PLAN`):** ایجنت بریف و اسناد تکمیلی را می‌خواند، مصاحبهٔ دومرحله‌ای (Step A ← Step B) را با مدیر محصول انجام می‌دهد، تعارض‌ها را در `conflicts` ثبت می‌کند و `ds-plan.json` (نسخهٔ ۴) و `ds-plan.md` را با جدول کد رنگ‌های هگز هر تم (`render-ds-plan.mjs`) ارائه می‌دهد.
2. **تأیید صریح و قفل هش:** پس از تأیید مدیر محصول، `approve-ds-plan.mjs` هش SHA-256 برنامه را ثبت می‌کند.
3. **فاز ۲ (`DELIVER`):** ایجنت الگوهای عمومی `authored/patterns/`، ثبت نمونه‌ها در `authored/showcases.tsx`، `ds-contract.json`، `USAGE.md` و `decisions-log.md` را آماده می‌کند.
4. **ساخت، اعتبارسنجی و بسته‌بندی:** اجرای `build-ds-gallery.mjs` ← `verify-ds-gallery.mjs` ← `package-design-system.mjs` (که `verify-consumer-handoff.mjs` را روی بایت‌های دقیق ZIP اجرا می‌کند).

---

## اجرای نمونهٔ مدیریت حوادث شبکه برق (`dual` theme)

پیش‌نیازها: **Node.js 24**، **npm**، **Python 3** و مرورگر **Chrome یا Edge** برای بررسی‌های هندسی و دسترس‌پذیری. دستورها را در PowerShell از ریشهٔ مخزن اجرا کنید:

```powershell
$ErrorActionPreference = 'Stop'
npm.cmd ci --prefer-offline --no-audit --no-fund

$runId = 'power-grid-plan-v1'
$run = "generated/ds-runs/$runId"
$fixture = 'examples/power-grid'
New-Item -ItemType Directory -Path $run -Force | Out-Null
Copy-Item "$fixture/ds-plan.json","$fixture/ds-plan.md","$fixture/USAGE.md","$fixture/decisions-log.md" $run -Force
if (Test-Path "$run/authored") { Remove-Item "$run/authored" -Recurse -Force }
Copy-Item "$fixture/authored" $run -Recurse -Force
node scripts/render-ds-plan.mjs "$run/ds-plan.json"
node scripts/approve-ds-plan.mjs "$run/ds-plan.json"

$contract = Get-Content "$fixture/ds-contract.template.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$contract.runId = $runId
$contract.planHash = (Get-Content "$run/ds-plan.json" -Raw -Encoding UTF8 | ConvertFrom-Json).approval.planHash
$contract | ConvertTo-Json -Depth 10 | Set-Content "$run/ds-contract.json" -Encoding utf8

node scripts/build-ds-gallery.mjs $runId
$env:DS_GALLERY_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/verify-ds-gallery.mjs $runId
node scripts/package-design-system.mjs $runId
npm.cmd --prefix "$run/power-grid-gallery" run start -- --hostname 127.0.0.1 --port 3038
```

پس از اجرا، [گالری محلی](http://127.0.0.1:3038/gallery) و [ورود به قالب مرجع](http://127.0.0.1:3038/starter) در دسترس‌اند. خروجی آرشیو در `exports/power-grid-plan-v1-ds.zip` ساخته می‌شود.

---

## اجرای نمونهٔ تأمین اجتماعی (`light` theme · ۷ الگو)

```powershell
$ErrorActionPreference = 'Stop'
$runId = 'social-insurance-pm-v11'
$run = "generated/ds-runs/$runId"
$fixture = 'examples/social-insurance-pm'
New-Item -ItemType Directory -Path $run -Force | Out-Null
Copy-Item "$fixture/ds-plan.json","$fixture/ds-plan.md","$fixture/ds-contract.json","$fixture/USAGE.md","$fixture/decisions-log.md","$fixture/product-brief.md" $run -Force
if (Test-Path "$run/authored") { Remove-Item "$run/authored" -Recurse -Force }
Copy-Item "$fixture/authored" $run -Recurse -Force

node scripts/build-ds-gallery.mjs $runId
$env:DS_GALLERY_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/verify-ds-gallery.mjs $runId
node scripts/package-design-system.mjs $runId
```

> اگر محیط شما اتصال Loopback را محدود می‌کند، می‌توانید از `node scripts/verify-ds-gallery.mjs <run-id> --in-process` استفاده کنید. البته گیت‌های مرورگر (`visibleContent`، `shellPagination`، `accessibility` و کنترل مرز `390px`) به اجرای Loopback و `DS_GALLERY_BROWSER` نیاز دارند.

---

## نصب، به‌روزرسانی و آزمون مصرف مستقل

- **نصب / به‌روزرسانی در پروژهٔ مصرف‌کننده:** پس از استخراج ZIP، دستور زیر را اجرا کنید (فایل `src/design-system/styles/custom-overrides.css` مصرف‌کننده در به‌روزرسانی حفظ می‌شود):

  ```powershell
  node install-design-system.mjs ./design-system <consumer-project>
  ```

- **ترتیب import استایل (Schema v4):** فقط `@/design-system/styles/index.css` را یک‌بار وارد کنید؛ این فایل به ترتیب `theme-overrides.css` و `custom-overrides.css` را بارگذاری می‌کند.
- **آزمون مستقل بستهٔ ZIP:**

  ```powershell
  node scripts/verify-consumer-handoff.mjs exports/power-grid-plan-v1-ds.zip generated/ds-runs/power-grid-plan-v1/consumer-handoff.json
  ```

- **بازسازی کاتالوگ پس از تغییر سورس نصر:**

  ```powershell
  npm.cmd run catalog
  ```
