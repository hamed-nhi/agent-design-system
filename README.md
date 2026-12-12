# ایجنت دیزاین‌سیستم

این پروژه از Product Brief و مصاحبهٔ مدیر محصول، برنامهٔ دیزاین‌سیستم می‌سازد. پس از تأیید برنامه، قالب کامل نصر، الگوهای قابل استفادهٔ مجدد، تم و گالری Next.js را در یک ZIP به ایجنت UI/UX تحویل می‌دهد.

برای شروع، ورودی‌ها، منطق هر مرحله، نحوهٔ باز کردن ZIP و چک‌لیست بازبینی گالری را در [راهنمای استفاده و پذیرش](docs/USAGE-AND-ACCEPTANCE.md) ببینید.

نمونهٔ اصلی این مخزن [مدیریت حوادث شبکه برق](examples/power-grid/) است: دو تم روشن و تیره، صف حوادث، مأموریت میدانی، قفل ایمنی و استعلام مشترک. ورودی محصول، تصمیم‌های مصاحبه، برنامه و سورس الگوها کنار هم قرار دارند تا اجرای نمونه قابل بازتولید باشد.

گالری پنج بخش دارد. اصول طراحی با ارجاع به بریف یا مصاحبه از `designPrinciples` در برنامه خوانده می‌شوند و شناسهٔ اجرا و تاریخ ثبت تأیید کنار هویت محصول دیده می‌شوند. نمونهٔ دیگری از تأمین اجتماعی نیز در [examples/social-insurance-pm](examples/social-insurance-pm/) قرار دارد.

برای کنترل‌های کنار هم، `data-ds-control-row` را روی گروه مستقیم کنترل‌ها قرار دهید. آزمون این گروه‌ها به مرورگر Chromium نصب‌شده و اجرای محلی نیاز دارد. قبل از اجرای verifier، مسیر Chrome یا Edge را در `DS_GALLERY_BROWSER` تنظیم کنید. آزمون در عرض ۱۴۴۰ و ۳۹۰ پیکسل اجرا می‌شود. برای شمارهٔ گام فارسی از قرارداد `data-ds-step-number` همراه با `bdi` استفاده کنید.

## اجزای پروژه

| مسیر | مسئولیت |
| --- | --- |
| [docs/design-system-agent-prompt.md](docs/design-system-agent-prompt.md) | پرامپت عمومی، مصاحبهٔ مدیر محصول و قواعد تأیید |
| [catalog/](catalog/) | فهرست کامپوننت‌ها، Props، توکن‌ها و قواعد استفاده |
| [Design_System/nasr/](Design_System/nasr/) | سورس React و TypeScript، استایل‌ها و دارایی‌های کاتالوگ اجرایی |
| [schemas/](schemas/) | قرارداد JSON برنامه و بستهٔ تحویل |
| [scripts/](scripts/) | فهرست‌سازی کاتالوگ، تأیید برنامه، ساخت گالری، بررسی HTTP و بسته‌بندی |
| [templates/](templates/) | پایهٔ Next.js، صفحه‌ها و چیدمان مرجع نصر با دادهٔ آموزشی، و گالری اجزا |
| [examples/](examples/) | Product Brief، مصاحبهٔ نمونه، برنامه، قرارداد و سورس الگوها |
| `generated/ds-runs/<run-id>/` | برنامهٔ هر اجرا، فایل‌های تألیفی، گالری ساخته‌شده و گزارش اعتبارسنجی |
| `exports/` | آرشیو نسخه‌دار برای ایجنت UI/UX |

## گردش کار

1. ایجنت از روی Product Brief، کاتالوگ و مصاحبه، `ds-plan.json` و `ds-plan.md` را می‌نویسد.
2. پس از تأیید صریح مدیر محصول، اسکریپت تأیید هش برنامه را ثبت می‌کند. ایجنت فایل‌های `authored/patterns/`، ثبت نمونه‌ها در `authored/showcases.tsx` و قرارداد مصرف را آماده می‌کند.
3. ابزار ساخت، صفحات نمونهٔ نصر، الگوها و تم تأییدشده را وارد پروژه می‌کند. بررسی TypeScript، بیلد و آزمون HTTP صفحه‌ها، نشست آموزشی و گالری باید موفق شوند تا ZIP صادر شود.

نصر قالب اجرایی پیش‌فرض و یکی از کاتالوگ‌های در دسترس است. تصمیم‌های کاربر دربارهٔ رنگ، تراکم، تم، پوستهٔ محصول و الگوها در برنامهٔ تأییدشده ثبت می‌شوند. برنامه در کنار پروژهٔ مرجع نصر به ایجنت UI/UX منتقل می‌شود. تم روشن، تیره و دوتمی با توکن‌های مجزا، تعویض تم در گالری، بررسی کنتراست و بررسی دسترس‌پذیری پشتیبانی می‌شوند.

## قالب اجرایی در بسته

- `nasr-app/` پروژهٔ کامل نصر با ورود آموزشی، داشبورد، فهرست و جزئیات کاربران، ثبت کاربر، مدیریت نقش‌ها، تأیید خروج و گالری است. صفحه‌ها و اجزای ناوبری از قالب‌های `iam` و `iam-nasr` مخزن `front-template` گرفته شده‌اند.
- `design-system/` همان اجزا، تم و الگوهای قابل مصرف مستقل را دارد. برنامهٔ تأییدشده، `ds-contract.json`، `USAGE.md` و `decisions-log.md` کنار آن هستند.
- ورود آموزشی بدون رمز انجام می‌شود و داده‌ها و تغییرات به همان نشست محلی محدودند. در فاز توسعه، نقطه‌های اتصال IAM و سرویس کاربران در `nasr-app/src/shared/` جایگزین می‌شوند.

## اجرای نمونهٔ مدیریت حوادث شبکه برق

پیش‌نیازها Node.js 24، npm و Python 3 هستند. دستورها را در PowerShell و از همین پوشه اجرا کنید. این نمونه تم دوگانه دارد و قانون قفل ایمنی آن در بسته به‌صورت نمونهٔ رابط کاربری است؛ تأیید HSE و اتصال به سامانهٔ عملیاتی باید جداگانه انجام شوند.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
npm.cmd ci --prefer-offline --no-audit --no-fund

$runId = 'power-grid-demo-1'
$run = "generated/ds-runs/$runId"
$fixture = 'examples/power-grid'
New-Item -ItemType Directory -Path $run | Out-Null
Copy-Item "$fixture/ds-plan.json","$fixture/ds-plan.md","$fixture/USAGE.md","$fixture/decisions-log.md" $run
Copy-Item "$fixture/authored" $run -Recurse
node scripts/approve-ds-plan.mjs "$run/ds-plan.json"

$contract = Get-Content "$fixture/ds-contract.template.json" -Raw | ConvertFrom-Json
$contract.runId = $runId
$contract.planHash = (Get-Content "$run/ds-plan.json" -Raw | ConvertFrom-Json).approval.planHash
$contract | ConvertTo-Json -Depth 10 | Set-Content "$run/ds-contract.json" -Encoding utf8

node scripts/build-ds-gallery.mjs $runId
$env:DS_GALLERY_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
node scripts/verify-ds-gallery.mjs $runId
node scripts/package-design-system.mjs $runId
npm.cmd --prefix "$run/power-grid-gallery" run start -- --hostname 127.0.0.1 --port 3038
```

پس از اجرا، [ورود به قالب مرجع](http://127.0.0.1:3038/starter) یا [گالری محلی](http://127.0.0.1:3038/gallery) را باز کنید. گزارش `verification.json` در پوشهٔ اجرا و بستهٔ `power-grid-demo-1-ds.zip` در `exports/` ساخته می‌شوند. پس از تغییر سورس کاتالوگ می‌توانید آن را با `npm.cmd run catalog` به‌روز کنید.

در محیطی که اتصال Loopback محدود است، `node scripts/verify-ds-gallery.mjs <run-id> --in-process` همان مسیرهای Next.js ساخته‌شده، کوکی نشست و CSS را بدون باز کردن پورت بررسی می‌کند. روش اجرا در گزارش ثبت می‌شود.

## آزمون مصرف مستقل بستهٔ ZIP

برای بسته‌ای که طبق قرارداد `RecordTable` و `PrefillReviewForm` را صادر می‌کند، این آزمون یک پروژهٔ موقت Next.js می‌سازد. سورس مصرفی و دستورهای نصب را از `design-system/`، `ds-contract.json` و `USAGE.md` درون ZIP می‌خواند. برنامهٔ گالری داخل بسته در آزمون استفاده نمی‌شود.

```powershell
node scripts/verify-consumer-handoff.mjs exports/power-grid-demo-1-ds.zip generated/ds-runs/power-grid-demo-1/consumer-handoff.json
```

این دستور به Node.js، npm و Python نیاز دارد. گزارش شامل هش ZIP، شناسهٔ اجرا، هش برنامه و نتیجهٔ نصب، TypeScript، بیلد و رندر صفحهٔ مصرف‌کننده است.

## نصب و به‌روزرسانی

پس از استخراج ZIP، دستور `node install-design-system.mjs ./design-system <consumer-project>` را اجرا کنید. فایل موجود `src/design-system/styles/custom-overrides.css` مصرف‌کننده در به‌روزرسانی حفظ می‌شود.

