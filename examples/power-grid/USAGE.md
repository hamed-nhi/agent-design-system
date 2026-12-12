# راهنمای مصرف

پوشهٔ design-system را در src/design-system قرار دهید و با alias `@/*` استایل `@/design-system/styles/index.css` را یک بار وارد کنید. وابستگی‌ها در ds-contract.json آمده‌اند. پوسته AppShell و الگوهای SearchableQueue، StatusTimeline، BlockedAction و AvailabilityCard از مسیرهای قرارداد صادر می‌شوند.

برای انتخاب تم، ویژگی `data-theme="light"` یا `data-theme="dark"` را روی عنصر ریشه یا ظرف مستقل قرار دهید. توکن‌های هر دو حالت در `tokens.dtcg.json` آمده‌اند. قفل ایمنی در گالری صرفاً یک نمونهٔ رابط است؛ استفادهٔ عملیاتی به کنترل سمت سرور و تأیید HSE نیاز دارد.
