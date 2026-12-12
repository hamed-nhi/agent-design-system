# استفاده از بستهٔ نمونهٔ صدور مجوز

پوشهٔ `design-system/` را به `src/design-system/` منتقل کنید. با alias برابر `@/* → ./src/*`، استایل `@/design-system/styles/index.css` را یک مرتبه در layout اصلی import کنید.

`QueueTable` و `BulkReferral` از `@/design-system/patterns` قابل import هستند. هر دو ردیف‌های تایپ‌شده و وضعیت نمایش دریافت می‌کنند. در `BulkReferral`، تابع `onRefer` فهرست شناسه‌های ناموفق را برمی‌گرداند تا برای تلاش مجدد انتخاب‌شده بمانند.
