# مصرف بستهٔ سلامت‌یار

پوشهٔ `design-system/` را در `src/design-system/` قرار دهید. وابستگی‌ها و alias را طبق `ds-contract.json` تنظیم کنید. در layout ریشه به این ترتیب import کنید.

```tsx
import "@/design-system/styles/index.css";
import "@/design-system/styles/theme-overrides.css";
```

`PatientQueueBoard` و `TimeSlotSelector` از `@/design-system/patterns` صادر می‌شوند. صف، فهرست ردیف‌ها و callback عملیات را از مصرف‌کننده می‌گیرد. callback پس از انجام عملیات، متن نتیجه را برمی‌گرداند. انتخاب ساعت کنترل‌شده است و روز شمسی به صورت رشته از مصرف‌کننده دریافت می‌شود.
