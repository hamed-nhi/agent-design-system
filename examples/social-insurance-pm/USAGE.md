# مصرف الگوهای عمومی دیزاین‌سیستم

پروژهٔ مرجع نصر را در `nasr-app/` و نمونه‌های تعاملی را در `/gallery` ببینید. برای نصب یا به‌روزرسانی مستقل پس از استخراج ZIP، دستور زیر را اجرا کنید:

```powershell
node install-design-system.mjs ./design-system <consumer-project>
```

فایل موجود `src/design-system/styles/custom-overrides.css` مصرف‌کننده در به‌روزرسانی حفظ می‌شود. استایل `@/design-system/styles/index.css` را یک‌بار در layout وارد کنید؛ این فایل به ترتیب `theme-overrides.css` و `custom-overrides.css` را شامل می‌شود. alias، وابستگی‌ها و فایل `tokens.dtcg.json` در `ds-contract.json` ثبت شده‌اند.

`AppShell` و نوع `AppShellProps` از `@/design-system` صادر می‌شوند. `brand`، `actions`، `links`، `activeHref` و `menuLabel` را از محصول تأمین کنید. `layout` بین `side` و `top` انتخاب می‌شود. `footer` اختیاری است و `children` محتوای قاب را می‌گیرد. منو در عرض کمتر از ۷۶۸ پیکسل جمع می‌شود.

| الگو | ورودی‌هایی که مصرف‌کننده تعیین می‌کند |
| --- | --- |
| RecordTable | ردیف‌ها، ستون‌ها، نمایش سلول و نوار ابزار |
| PrefillReviewForm | مقادیر اولیه، تعریف فیلدها، تابع اعتبارسنجی، پیش‌نمایش و callback ارسال |
| StatusTimeline | عنوان، تاریخ، نشان وضعیت، گام جاری و اقدام هر گام |
| AttachmentChecklist | اقلام ضروری و اختیاری، اعتبارسنجی فایل، اقدام کنار هر مورد و callback ارسال |
| SearchableQueue | ردیف‌ها، ستون‌ها، تابع جست‌وجو، فیلترها و قواعد مرتب‌سازی |
| RecordDetails | سربرگ و بخش‌های عنوان‌دار با محتوای دلخواه |
| DualNoteComposer | گزینه‌ها، برچسب دو یادداشت، قواعد اعتبارسنجی، پیش‌نمایش و callback ارسال |

متن محصول، داده‌ها، محدودیت فایل، مسیر شروع درخواست و تغییر وضعیت نمونه را در `nasr-app/src/app/gallery/showcases.tsx` ببینید. ایجنت UI/UX بر اساس نیاز محصول همین ورودی‌ها و تعامل‌ها را تعریف می‌کند.


پوشهٔ `nasr-app/` را با `npm ci`، `npm run build` و سپس `npm run start` اجرا کنید. در همان پروژه، `/` و `/gallery` نمونه‌ها را نمایش می‌دهند و `/starter` ورود آزمایشی قالب را باز می‌کند. اندازه، خانواده و وزن فونت، مقیاس‌ها و نسبت کنتراست در «مشخصات فنی توکن‌ها و کنتراست» دیده می‌شوند.

برای وضعیت‌ها از `StatusBadge` و مقادیر `neutral`، `info`، `success`، `warning` و `danger` استفاده کنید. هر گام `StatusTimeline` می‌تواند `status: { tone, label }` داشته باشد و شمارهٔ فارسی در کتابخانهٔ الگو تولید می‌شود. در `DualNoteComposer` توضیح مخاطب یادداشت داخلی را از طریق `labels.secondaryHint` مشخص کنید.
