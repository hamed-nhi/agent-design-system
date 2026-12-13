"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import { AppShell, TextField, Pagination, PaginationPage, StatusBadge, Button, CheckboxField, DatePicker, Dropdown, DropdownOption, Tab, TabList, Toast } from "@/design-system";
import identity from "../identity.json";
import { ShowcaseFrame, type Showcase } from "./ShowcaseFrame";
import { showcases } from "./showcases";
import styles from "./gallery.module.css";
export type {Showcase} from "./ShowcaseFrame";

const layers = [["scope","خروجی‌های ایجنت و پوشش دیزاین‌سیستم"],["principles","اصول و هویت محصول"],["foundation","پایه‌ها و توکن‌ها"],["primitives","اجزای پایه"],["patterns","الگوها و سناریوهای محصول"],["guidelines","راهنمای مصرف"]] as const;
const standardLayers: {title: string; status: string; tone: "success" | "info" | "neutral"; summary: string}[] = [
  {title:"۱. شناخت نیاز و هم‌راستایی محصول", status:"پوشش کامل", tone:"success", summary:"استخراج نیازهای ظاهری، حل تناقض بین اسناد و مصاحبه با مدیر محصول."},
  {title:"۲. اصول طراحی و هویت برند", status:"پوشش نسبی", tone:"info", summary:"اصول طراحی، نام و رنگ محصول؛ بدون طراحی لوگو و تصویرسازی."},
  {title:"۳. پایه‌ها و توکن‌ها", status:"پوشش نسبی", tone:"info", summary:"رنگ، تم، فونت، فاصله، گوشه و سایه؛ بدون توکن حرکت و انیمیشن."},
  {title:"۴. اجزای پایه و دسترس‌پذیری", status:"پوشش کامل", tone:"success", summary:"۳۴ جزء آمادهٔ نصر، پوستهٔ ناوبری، راست‌به‌چپ (RTL) و بررسی خوانایی."},
  {title:"۵. الگوهای ترکیبی و حالت‌ها", status:"پوشش کامل", tone:"success", summary:"الگوهای آماده در ۴ حالت عادی، بارگذاری، خالی و خطا و نمای موبایل."},
  {title:"۶. راهنمای مصرف و قرارداد فنی", status:"پوشش کامل", tone:"success", summary:"قاعده‌های باید/نباید، قرارداد ماشینی اتصال و راهنمای استفاده."},
  {title:"۷. کنترل کیفیت و تحویل", status:"پوشش نسبی", tone:"info", summary:"تأیید برنامه، ۶ بررسی خودکار و بستهٔ ZIP؛ بدون همگام‌سازی Figma."},
];
const agentOutputs: {title: string; inside: string; nextAgent: string}[] = [
  {
    title:"۱. برنامهٔ مصوب (ds-plan.json و ds-plan.md)",
    inside:"تصمیم‌های مصاحبه با مدیر محصول، رنگ‌های هر تم، اصول طراحی، فهرست الگوها، حل تناقض‌های اسناد و کد تأیید برنامه.",
    nextAgent:"به ایجنت بعدی دقیقاً می‌گوید چه تصمیم‌هایی گرفته شده و چرا، تا طراحی صفحات با هدف محصول هم‌راستا بماند.",
  },
  {
    title:"۲. کتابخانهٔ کد دیزاین‌سیستم (design-system/)",
    inside:"اجزای آمادهٔ نصر، استایل رنگ و تم روشن/تیره، فونت فارسی، آیکون‌ها، الگوهای عمومی محصول و فایل توکن‌های استاندارد.",
    nextAgent:"بلوک‌های سازندهٔ آمادهٔ استفاده را می‌دهد؛ ایجنت UI/UX به‌جای ساخت دوبارهٔ دکمه، جدول یا فرم، مستقیم از همین‌ها صفحه می‌سازد.",
  },
  {
    title:"۳. قرارداد فنی اتصال (ds-contract.json)",
    inside:"مسیر نصب، نام کوتاه مسیرها، وابستگی‌های لازم، ترتیب بارگذاری استایل‌ها و فهرست دقیق نام اجزا و الگوهای قابل استفاده.",
    nextAgent:"حدس‌زدن فنی را حذف می‌کند؛ ایجنت بعدی بدون خطا می‌داند هر جزء را با چه نامی و از چه مسیری وارد پروژه کند.",
  },
  {
    title:"۴. راهنمای مصرف و سابقهٔ تصمیم‌ها (USAGE.md و decisions-log.md)",
    inside:"روش سادهٔ استفاده از هر الگو، ورودی‌هایی که باید پر شوند و دلیل انتخاب هر تصمیم مهم (مثل قفل ایمنی یا تم).",
    nextAgent:"کمک می‌کند ایجنت بعدی الگوها را درست به‌کار ببرد و تصمیم‌های قبلی محصول را در صفحات جدید نقض نکند.",
  },
  {
    title:"۵. گالری تعاملی و پروژهٔ شروع (nasr-app/)",
    inside:"همین گالری زنده با همهٔ حالت‌های عادی، بارگذاری، خالی و خطا به‌همراه پروژهٔ آمادهٔ نصر (ورود آزمایشی، داشبورد، کاربران و نقش‌ها در /starter).",
    nextAgent:"هم مرجع بصری زنده است تا شکل واقعی و نمای موبایل دیده شود و هم نقطهٔ شروع آماده برای ساخت صفحات جدید.",
  },
  {
    title:"۶. گزارش سلامت و کیفیت (verification.json)",
    inside:"نتیجهٔ بررسی خودکار بیلد، خوانایی رنگ‌ها، سازگاری با موبایل، راست‌به‌چپ (RTL)، دسترس‌پذیری و نبود خطا یا اخطار کد.",
    nextAgent:"اطمینان می‌دهد پایه‌ای که تحویل گرفته شده سالم و آزموده‌شده است؛ اگر موردی ناقص باشد، دقیقاً مشکل را نشان می‌دهد.",
  },
  {
    title:"۷. بستهٔ نهایی ZIP و اسکریپت نصب (install-design-system.mjs)",
    inside:"همهٔ فایل‌های بالا در یک بستهٔ یکجا و نسخه‌دار، به‌همراه اسکریپت نصب و به‌روزرسانی امن.",
    nextAgent:"تحویل تمیز و قابل حمل به پروژهٔ بعدی را ممکن می‌کند و هنگام به‌روزرسانی، تغییرات اختصاصی پروژهٔ مصرف‌کننده را پاک نمی‌کند.",
  },
];
const colors = {primary:"رنگ اصلی", accent:"تأکید",surface:"سطح",border:"مرز",neutral:"خنثی",info:"اطلاع",success:"موفقیت",warning:"هشدار",danger:"خطر",foreground:"متن اصلی",secondaryText:"متن فرعی",strongSuccess:"موفقیت پررنگ",strongWarning:"هشدار پررنگ",strongDanger:"خطر پررنگ"};
const typeScale = {heading:"عنوان",body:"متن اصلی",caption:"توضیح کوتاه"};
const typeSamples = {heading:identity.displayName,body:identity.subtitle,caption:"آخرین به‌روزرسانی"};
const tones = ["neutral", "info", "success", "warning", "danger"] as const;
const scaleLabels: Record<string, string> = {spacing:"مقیاس فاصله‌گذاری",radius:"گردی گوشه‌ها",elevation:"سایه و ارتفاع",grid:"شبکه و نقطهٔ شکست"};
const guidance = [
  ["سلسله‌مراتب دکمه‌ها", "برای هر تصمیم یک اقدام اصلی نمایش دهید.", "دو دکمهٔ هم‌اهمیت برای یک تصمیم قرار ندهید."],
  ["وضعیت و بازخورد", "معنای وضعیت را با متن و نشانه در کنار رنگ منتقل کنید.", "کاربر را برای فهم خطا یا موفقیت به رنگ وابسته نکنید."],
];
type ShellPlan = { showcaseId: string; previews: {label: string; layout: "sidebar" | "top"; footer: boolean; collapsible: boolean}[] };
const shellPlan = identity.appShell as ShellPlan | null;
// JSON imports infer a null-only type when an unversioned run is generated.
const revisionVersion: string | null = identity.revision.version as string | null;
const patterns = (showcases as readonly Showcase[]).filter(item => item.id !== shellPlan?.showcaseId);

function ShellPreview({ label, layout, footer, collapsible }: ShellPlan["previews"][number]) {
  const [expanded, setExpanded] = useState(true);
  return <div data-ds-shell-preview={layout} data-ds-shell-footer={footer} data-ds-shell-collapsible={collapsible}>
    <h4>{label}</h4>
    <AppShell brand={identity.displayName} layout={layout === "sidebar" ? "side" : "top"} menuLabel={label} activeHref="#primitives"
      links={expanded ? [{href:"#primitives", label:"نمای کلی"}, {href:"#patterns", label:"الگوها"}] : []}
      footer={footer ? <Link href="#guidelines">راهنما</Link> : undefined}
      actions={collapsible ? <Button appearance="outlined" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>نمایش منو</Button> : undefined}>
      <p>ناحیهٔ محتوا و نمونهٔ ناوبری {label}</p>
    </AppShell>
  </div>;
}

function luminance(value: string) {
  const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return undefined;
  const channels = hex.length === 3 ? [...hex].map(char => char + char) : hex.match(/../g)!;
  return channels.reduce((sum, channel, index) => {
    const color = parseInt(channel, 16) / 255;
    return sum + [0.2126, 0.7152, 0.0722][index] * (color <= 0.04045 ? color / 12.92 : ((color + 0.055) / 1.055) ** 2.4);
  }, 0);
}
function contrast(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return a === undefined || b === undefined ? "نیازمند اندازه‌گیری" : ((Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05)).toFixed(2) + ":1";
}
function entries<K extends string,V>(map:Record<K,V>){return Object.entries(map) as [K,V][];}
function jump(id:string){window.location.hash=id;}
export default function Gallery() {
  const [theme,setTheme] = useState<"light" | "dark">(identity.themeMode === "dark" ? "dark" : "light");
  const [active,setActive]=useState<string>("scope");
  const [page,setPage]=useState(1);
  const [selection,setSelection]=useState("همه");
  const [tab,setTab]=useState(0);
  const [toast,setToast]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const update=()=>{
      const root = document.scrollingElement;
      if (root && root.scrollHeight > root.clientHeight && root.scrollHeight - root.clientHeight - root.scrollTop <= 2) {
        setActive("guidelines");
        return;
      }
      const current=layers.filter(([id])=>(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)<=100);
      setActive(current.at(-1)?.[0] ?? layers[0][0]);
    };
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("hashchange",update);
    window.addEventListener("resize",update);
    return ()=>{
      window.removeEventListener("scroll",update);
      window.removeEventListener("hashchange",update);
      window.removeEventListener("resize",update);
    };
  },[]);
  const values = (identity.themeValues as Record<string, typeof identity.values>)[theme] ?? identity.values;
  return <div dir="rtl" data-theme={theme} className={styles.shell}>
    <aside className={styles.sidebar}><strong>{identity.displayName}</strong>
      <nav aria-label="بخش‌های دیزاین‌سیستم">{layers.map(([id,label])=><Link key={id} aria-current={active===id?"location":undefined} href={"#"+id}>{label}</Link>)}</nav>
      <Link className={styles.starter} href="/starter">قالب مرجع پایه ↗</Link>
    </aside>
    <main className={styles.gallery}>
      <header><h1>دیزاین‌سیستم {identity.displayName}</h1><p>{identity.subtitle}</p>
        {identity.themeMode === "dual" && <div role="group" aria-label="حالت نمایش" className={styles.controls}><Button appearance={theme === "light" ? "filled" : "outlined"} aria-pressed={theme === "light"} onClick={() => setTheme("light")}>حالت روشن</Button><Button appearance={theme === "dark" ? "filled" : "outlined"} aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>حالت تیره</Button></div>}
        <div className={styles.controls}>
          <StatusBadge tone="success">برنامه تأیید شده</StatusBadge>
          {revisionVersion && <span>نسخه {revisionVersion.replace(/\d/g, digit => Number(digit).toLocaleString("fa-IR"))}</span>}
          <time dateTime={identity.revision.approvedAt} data-approval-status={identity.revision.status}>{new Intl.DateTimeFormat("fa-IR", {dateStyle:"medium",timeZone:"Asia/Tehran"}).format(new Date(identity.revision.approvedAt))}</time>
        </div>
      </header>
      <section id="scope">
        <details className={`${styles.card} ${styles.scopeDisclosure}`}>
          <summary className={styles.scopeSummary}>
            <span>خروجی‌های این ایجنت چیست و چه کمکی به ایجنت بعدی می‌کند؟</span>
            <StatusBadge tone="info">۷ خروجی تحویلی · پوشش دیزاین‌سیستم</StatusBadge>
          </summary>
          <div className={styles.scopeBody}>
            <div>
              <div className={styles.coverageBanner}>
                <h3>خروجی‌های این ایجنت و فایدهٔ آن‌ها برای ایجنت بعدی (UI/UX)</h3>
                <p>در ادامه به زبان ساده آمده که دقیقاً چه فایل‌هایی تولید می‌شود، داخل هرکدام چیست و چطور کار ایجنت بعدی را برای ساخت صفحات محصول ساده و مطمئن می‌کند:</p>
              </div>
              <div className={styles.coverageList}>
                {agentOutputs.map(({title,inside,nextAgent})=><div className={styles.coverageRow} key={title}>
                  <div className={styles.coverageTitle}><strong>{title}</strong></div>
                  <div className={styles.coverageInside}><strong>داخلش چیست؟</strong><p>{inside}</p></div>
                  <div className={styles.coverageWhy}><strong>کمک به ایجنت بعدی (UI/UX)</strong><p>{nextAgent}</p></div>
                </div>)}
              </div>
            </div>
            <div>
              <h3>این ۷ خروجی در مقایسه با یک دیزاین‌سیستم استاندارد</h3>
              <p className={styles.scopeLead}>برای مقایسهٔ شفاف، وضعیت پوشش هر لایهٔ استاندارد دیزاین‌سیستم در این ایجنت:</p>
              <div className={styles.standardGrid}>
                {standardLayers.map(({title,status,tone,summary})=><div className={styles.standardItem} key={title}>
                  <div className={styles.standardHead}><strong>{title}</strong><StatusBadge tone={tone}>{status}</StatusBadge></div>
                  <p>{summary}</p>
                </div>)}
              </div>
              <div className={styles.outOfScope}>
                <strong>آنچه بیرون از کار این ایجنت است (مراحل بعدی)</strong>
                <p>طراحی لوگو و تصویرسازی، کار با Figma، انیمیشن و صدا، ساخت صفحات نهایی محصول، اتصال واقعی به سرور و ورود کاربران، و بررسی با صفحه‌خوان واقعی.</p>
              </div>
            </div>
          </div>
        </details>
      </section>
      <section id="principles"><h2>{layers[1][1]}</h2>
        <div className={styles.card}>
          {identity.principles.length ? <ul className={styles.principles}>{(identity.principles as {title:string;decision:string;source:string}[]).map(({title,decision,source})=>
            <li key={decision}><strong>{title}: </strong>{decision}<small>{source}</small></li>)}</ul> : <p>اصول طراحی در برنامهٔ این نسخه ثبت نشده‌اند.</p>}
        </div>
      </section>
      <section id="foundation"><h2>{layers[2][1]}</h2>
        <div className={styles.card}><h3>پالت رنگ و نقش کاربردی</h3><div className={styles.palette}>
          {entries(colors).map(([role,label])=><div key={role}><span aria-hidden className={styles.chip} style={{backgroundColor:"var("+values[role].token+")"}}/>
            <strong>{label}</strong></div>)}
        </div></div>
        <div className={styles.card}>
          <h3>تایپوگرافی و تراکم</h3>
          <dl className={styles.typeSamples}>
            {entries(typeScale).map(([role,label])=><div key={role}>
              <dt>{label}</dt>
              <dd style={{font:"var("+values[role].token+")"}}>
                {typeSamples[role]}
              </dd>
            </div>)}
          </dl>
          {(identity.typographySpecimens as {label: string; sample: string}[]).map(({label,sample}) =>
            <div key={label} data-ds-typography-specimen className={styles.specimen}><h4>{label}</h4>
              <p style={{font:"var("+values.body.token+")"}}><bdi dir="auto">{sample}</bdi></p></div>)}
          {identity.density && <p>تراکم {identity.density}</p>}
        </div>
        <div className={styles.card}><h3>فاصله، گوشه‌ها، سایه و شبکه</h3>
          <div className={styles.foundationGrid}>
            {Object.entries(identity.scales as Record<string,{token:string;value:string}[]>).map(([group, tokens])=>
              <div key={group} data-foundation-group={group}><h4>{scaleLabels[group] ?? group}</h4>
                <div className={styles.scale} data-scale={group} aria-hidden>{group==="grid"
                  ? Array.from({length:Number(tokens[0]?.value)},(_,index)=><span key={index}/>)
                  : null}</div>
                {group === "grid" ? <small>{Number(tokens[0]?.value).toLocaleString("fa-IR")} ستون در دسکتاپ · چینش تطبیقی در عرض کمتر</small> :
                  <div className={styles.scale} data-scale={group}>{tokens.map(({token,value})=>
                    <figure key={token}><span aria-hidden style={group==="spacing" ? {inlineSize:"var("+token+")"} : group==="radius" ? {borderRadius:"var("+token+")"} : {boxShadow:"var("+token+")"}}/>
                      <figcaption>{group === "elevation" ? ({"--ds-elevation-overlay":"لایهٔ شناور","--ds-elevation-raised":"سطح برجسته","--ds-elevation-flat":"سطح تخت"} as Record<string,string>)[token] ?? "سطح" : group === "radius" && token.endsWith("-full") ? "کپسولی" : `${parseFloat(value).toLocaleString("fa-IR")} پیکسل`}</figcaption>
                    </figure>)}</div>}
              </div>)}
          </div>
        </div>
        <details className={styles.card} id="design-specifications">
          <summary>مشخصات فنی اجرا، توکن‌ها و کنتراست</summary>
          <dl className={styles.specs}>
            <div><dt>شناسهٔ اجرا</dt><dd><code dir="ltr">{identity.revision.runId}</code></dd></div>
            <div><dt>هش برنامه</dt><dd><code dir="ltr">{identity.revision.planHash}</code></dd></div>
          </dl>
          <dl className={styles.specs}>
            {[...entries(colors), ...entries(typeScale), ["spacing","فاصلهٔ پایه"] as const].map(([role,label])=><div key={role}>
              <dt>{label}</dt>
              <dd><code dir="ltr">{values[role].token}</code><code dir="ltr">{values[role].value}</code></dd>
            </div>)}
          </dl>
          <dl className={styles.specs}>{Object.entries(identity.scales as Record<string,{token:string;value:string}[]>).map(([group,tokens])=>
            <div key={group}><dt>{scaleLabels[group] ?? group}</dt><dd>{tokens.map(({token,value})=><code key={token} dir="ltr">{token} = {value}</code>)}</dd></div>)}</dl>
          <h4>کنتراست متن روی سطح</h4>
          <ul><li>متن اصلی <bdi dir="ltr">{contrast(values.foreground.value, values.surface.value)}</bdi></li>
            <li>متن دکمه روی رنگ اصلی <bdi dir="ltr">{contrast(values.buttonText.value, values.primary.value)}</bdi></li>
            <li>متن دکمه روی رنگ تأکید <bdi dir="ltr">{contrast(values.buttonText.value, values.accent.value)}</bdi></li>
            <li>متن فرعی <bdi dir="ltr">{contrast(values.secondaryText.value, values.surface.value)}</bdi></li>
            <li>متن موفقیت <bdi dir="ltr">{contrast(values.strongSuccess.value, values.success.value)}</bdi></li>
            <li>متن هشدار <bdi dir="ltr">{contrast(values.warningText.value, values.warning.value)}</bdi></li>
            <li>متن خطا <bdi dir="ltr">{contrast(values.strongDanger.value, values.danger.value)}</bdi></li></ul>
          <p>حداقل نسبت برای متن معمولی در سطح AA برابر ۴٫۵ به ۱ است.</p>
        </details>
      </section>
      <section id="primitives"><h2>{layers[3][1]}</h2>
        <ShowcaseFrame id="control-hierarchy" title="سلسله‌مراتب کنترل‌ها" states={{default:<div className={styles.controls}>
          <Button size="medium">اقدام اصلی</Button><Button size="medium" appearance="outlined">اقدام دوم</Button>
          <Button size="medium" appearance="text">اقدام کم‌تأکید</Button><Button size="medium" disabled>غیرفعال</Button><CheckboxField label="انتخاب"/></div>}}/>
        <div className={styles.card}><h3>ورودی، انتخاب و بازخورد</h3>
          <div className={styles.fieldSamples}><TextField labelPosition="above" label="عنوان" description="برای مشاهدهٔ فوکوس وارد فیلد شوید"/><TextField labelPosition="above" label="شناسه" error="شناسه را وارد کنید"/></div>
          <h4>فهرست بازشو</h4>
          <Dropdown trigger={<Button appearance="outlined">وضعیت · {selection} <span aria-hidden>▾</span></Button>}>{["همه","باز","بسته"].map(value=><DropdownOption key={value} selected={value===selection} onClick={()=>setSelection(value)}>{value}</DropdownOption>)}</Dropdown>
          <h4>اعلان موقت</h4>
          <Button appearance="outlined" onClick={()=>setToast(true)}>نمایش اعلان</Button>
          {toast && <Toast className={styles.feedback} dismissLabel="بستن اعلان" onDismiss={()=>setToast(false)}>نمایش موارد · {selection}</Toast>}
          <h4>صفحه‌بندی</h4>
          <Pagination aria-label="صفحه‌بندی نتایج" previousDisabled={page===1} nextDisabled={page===3} onPrevious={()=>setPage(page-1)} onNext={()=>setPage(page+1)}>{[1,2,3].map(n=><PaginationPage selected={page===n} key={n} onClick={()=>setPage(n)}>{n.toLocaleString("fa-IR")}</PaginationPage>)}</Pagination>
        </div>
        <div className={styles.card}><h3>هشدارهای درون صفحه</h3>
          <div className={styles.alerts}>{(["info","success","warning","danger"] as const).map((tone,i)=>
            <div key={tone} data-tone={tone}><StatusBadge tone={tone}>{colors[tone]}</StatusBadge><p>{["نتایج به‌روزرسانی شدند.","تغییرات ذخیره شد.","مدارک را پیش از ارسال مرور کنید.","ثبت انجام نشد. دوباره تلاش کنید."][i]}</p></div>)}</div>
        </div>
        <div className={styles.card}><h3>تب‌ها، پنجرهٔ گفت‌وگو و تاریخ‌گیر</h3>
          <TabList aria-label="نمایش اطلاعات نمونه">{["نمای کلی","جزئیات"].map((label,index)=>
            <Tab key={label} selected={index===tab} aria-pressed={index===tab} onClick={()=>setTab(index)}>{label}</Tab>)}</TabList>
          <p role="status">{tab===0 ? "نمای کلی اطلاعات نمونه" : "جزئیات اطلاعات نمونه"}</p>
          <Button appearance="outlined" onClick={()=>dialog.current?.showModal()}>باز کردن پنجرهٔ تأیید</Button>
          <dialog ref={dialog} className={styles.dialog} aria-labelledby="gallery-dialog-title">
            <h4 id="gallery-dialog-title">تأیید تغییرات</h4><p>برای بازگشت به گالری، پنجره را ببندید.</p>
            <Button onClick={()=>dialog.current?.close()}>بستن پنجره</Button>
          </dialog>
          <h4>تاریخ‌گیر شمسی</h4><DatePicker/>
        </div>
        {shellPlan && <ShowcaseFrame id={shellPlan.showcaseId} title="پوستهٔ برنامه" states={{default:
          shellPlan.previews.map(preview => <ShellPreview key={preview.label} {...preview}/>)
        }}/>}
        <ShowcaseFrame id="semantic-status" title="معنای وضعیت‌ها" states={{default:<div className={styles.controls}>{tones.map(tone=>
          <StatusBadge key={tone} tone={tone}>{colors[tone]}</StatusBadge>)}</div>}}/>
      </section>
      <section id="patterns"><h2>{layers[4][1]}</h2>
        <Dropdown trigger={<Button appearance="outlined">رفتن به یک الگو <span aria-hidden>▾</span></Button>}>{patterns.map(({id,title})=><DropdownOption key={id} onClick={()=>jump(id+"-title")}>{title}</DropdownOption>)}</Dropdown>
        {patterns.map(item=><ShowcaseFrame key={item.id} {...item} pageTheme={theme} allowThemePreview={identity.themeMode === "dual"} recommendedTheme={(identity.itemThemes as Record<string,"light"|"dark">)[item.id] ?? item.theme} viewport={(identity.viewports as Record<string,"desktop"|"mobile">)[item.id] ?? item.viewport}/>)}
      </section>
      <section id="guidelines"><h2>{layers[5][1]}</h2>
        {[...guidance, ...(identity.usageGuidelines as {title:string; do:string; avoid:string}[])
          .filter(rule => {
            const text = `${rule.title} ${rule.do} ${rule.avoid}`;
            const duplicatesCore = guidance.some(([coreTitle]) => coreTitle === rule.title) ||
              (/تکیه صرف بر رنگ|وابسته.*رنگ|فقط.*رنگ/.test(text) && !/قفل|ایمنی|اکیپ|میدانی|شب/.test(text));
            return !duplicatesCore;
          })
          .map(rule => [rule.title, rule.do, rule.avoid])].map(([title,doThis,avoid])=><div className={styles.card} key={title}>
          <h3>{title}</h3><dl className={styles.guidance}><div data-guidance="do"><dt><svg aria-hidden viewBox="0 0 16 16"><path d="m3 8 3 3 7-7"/></svg>باید</dt><dd>{doThis}</dd></div><div data-guidance="avoid"><dt><svg aria-hidden viewBox="0 0 16 16"><path d="m4 4 8 8m0-8-8 8"/></svg>نباید</dt><dd>{avoid}</dd></div></dl>
        </div>)}
      </section>
    </main></div>;
}
