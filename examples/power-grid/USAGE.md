# راهنمای مصرف

پوشهٔ `design-system` را با `node install-design-system.mjs ./design-system <consumer-project>` در `src/design-system` نصب یا به‌روزرسانی کنید (فایل `src/design-system/styles/custom-overrides.css` مصرف‌کننده حفظ می‌شود). با alias `@/*` استایل `@/design-system/styles/index.css` را یک‌بار وارد کنید؛ این فایل به ترتیب `theme-overrides.css` و `custom-overrides.css` را شامل می‌شود. وابستگی‌ها در `ds-contract.json` آمده‌اند. پوستهٔ `AppShell` و الگوهای `SearchableQueue`، `StatusTimeline`، `BlockedAction` و `AvailabilityCard` از مسیرهای قرارداد صادر می‌شوند.

برای انتخاب تم، ویژگی `data-theme="light"` یا `data-theme="dark"` را روی عنصر ریشه یا ظرف مستقل قرار دهید. توکن‌های هر دو حالت در `tokens.dtcg.json` آمده‌اند. قفل ایمنی در گالری صرفاً یک نمونهٔ رابط است؛ استفادهٔ عملیاتی به کنترل سمت سرور و تأیید HSE نیاز دارد.
