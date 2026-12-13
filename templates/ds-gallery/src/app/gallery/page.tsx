"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import { AppShell, TextField, Pagination, PaginationPage, StatusBadge, Button, CheckboxField, DatePicker, Dropdown, DropdownOption, Tab, TabList, Toast } from "@/design-system";
import identity from "../identity.json";
import { ShowcaseFrame, type Showcase } from "./ShowcaseFrame";
import { showcases } from "./showcases";
import styles from "./gallery.module.css";
export type {Showcase} from "./ShowcaseFrame";

const layers = [["scope","چارچوب و پوشش دیزاین‌سیستم"],["principles","اصول و هویت محصول"],["foundation","پایه‌ها و توکن‌ها"],["primitives","اجزای پایه"],["patterns","الگوها و سناریوهای محصول"],["guidelines","راهنمای مصرف"]] as const;
const standardLayers: {title: string; status: string; tone: "success" | "info" | "neutral"; summary: string}[] = [
  {title:"۱. کشف نیاز و هم‌راستایی محصول", status:"پوشش کامل", tone:"success", summary:"استخراج نیازهای UI، حل تعارض اسناد و مصاحبهٔ بی‌طرف با مدیر محصول."},
  {title:"۲. اصول طراحی و هویت برند", status:"پوشش نسبی", tone:"info", summary:"اصول طراحی و هویت نام/زیرعنوان پوشش داده می‌شود؛ طراحی لوگو و تصویرسازی بیرون از این ایجنت است."},
  {title:"۳. پایه‌ها و توکن‌های طراحی", status:"پوشش نسبی", tone:"info", summary:"رنگ، تم، تایپوگرافی، فاصله، گردی، سایه و شبکه پوشش داده می‌شود؛ توکن‌های حرکت و انیمیشن در این نسخه نیستند."},
  {title:"۴. اجزای پایه، پوسته و دسترس‌پذیری", status:"پوشش کامل", tone:"success", summary:"۳۴ کامپوننت نصر، پوستهٔ AppShell، RTL بومی و آزمون خودکار WCAG 2.1 AA."},
  {title:"۵. الگوهای ترکیبی و حالت‌های مرزی", status:"پوشش کامل", tone:"success", summary:"الگوهای عمومی React/TS با پوشش حالت‌های عادی، بارگذاری، خالی و خطا و انطباق موبایل ۳۹۰px."},
  {title:"۶. راهنمای مصرف و قرارداد فنی", status:"پوشش کامل", tone:"success", summary:"کارت‌های باید/نباید، ds-contract.json، USAGE.md و decisions-log.md."},
  {title:"۷. حاکمیت، کنترل کیفیت و تحویل", status:"پوشش نسبی", tone:"info", summary:"حاکمیت سه‌سطحی، قفل هش، ۶ گیت خودکار و بسته‌بندی ZIP پوشش داده می‌شود؛ همگام‌سازی Figma و پایش مصرف بیرون دامنه است."},
];
const agentCoverage: {title: string; items: string[]; why: string}[] = [
  {
    title:"۱. کشف نیاز، کاتالوگ و مصاحبه با PM",
    items:[
      "ممیزی سه‌بخشی اسناد ورودی (قطعی‌شده، غایب، مبهم یا متعارض) پیش از طرح سؤال.",
      "کشف پویای کامپوننت‌ها، توکن‌ها، اسکیماها و اسکریپت‌های کاتالوگ نصر بدون ثابت‌نویسی.",
      "استخراج صرفاً نیازهای مؤثر بر UI و ثبت صریح تعارض میان اسناد در conflicts (همراه با مسدودکردن تأیید پیش از حل).",
      "مصاحبهٔ دومرحله‌ای بی‌طرف روی ۸ محور از جمله تم روشن/تیره/دوگانه، اولویت موبایل/دسکتاپ هر نقش، پالت، پوسته، تراکم و هندسه.",
      "تعیین استراتژی اجرا (Reuse یا Theme & Extend؛ و ثبت شکاف در صورت نیاز به Build New).",
    ],
    why:"بریف معمولاً دربارهٔ ظاهر، تم و چیدمان سکوت می‌کند؛ ایجنت نباید حدس بزند، سلیقه تحمیل کند یا قابلیت خارج از سند بسازد.",
  },
  {
    title:"۲. اصول طراحی و هویت محصول",
    items:[
      "تزریق پویای نام و زیرعنوان محصول در کل گالری و پوسته برای جلوگیری از نشت عنوان قالب پایه.",
      "تدوین ۳ تا ۴ اصل طراحی مستند به بریف یا مصاحبه با لحن رسمی یکدست.",
      "نمایش نسخه، وضعیت و تاریخ تأیید برنامه در هدر و ثبت شناسهٔ اجرا و هش در مشخصات فنی.",
    ],
    why:"وقتی ایجنت UI/UX یا طراح بین دو گزینه مردد می‌شود، معیار تصمیم‌گیری روشن و هم‌راستا با محصول دارد.",
  },
  {
    title:"۳. پایه‌ها و توکن‌ها",
    items:[
      "پالت نقش‌محور (اصلی، تأکید، سطح، مرز، خنثی، متن اصلی/فرعی و ۴ طیف معنایی ملایم و پررنگ).",
      "تایپوگرافی یکپارچه با نمونه‌های BiDi-ایمن (LTR/عددی)، تراکم و مقیاس‌های فاصله، گردی، سایه و شبکه.",
      "پشتیبانی کامل تم روشن، تیره و دوگانه با تولید theme-overrides.css (و استخراج خودکار outlineهای تیره) و خروجی DTCG.",
      "بخش بازشوندهٔ مشخصات فنی و سنجش نسبت کنتراست AA برای خلوت ماندن نمای مدیر محصول.",
    ],
    why:"هر محصول بدون دست‌کاری سورس کامپوننت‌های نصر هویت بصری اختصاصی و قابل نگهداری می‌گیرد.",
  },
  {
    title:"۴. اجزای پایه و پوسته",
    items:[
      "۳۴ کامپوننت استاندارد نصر: دکمه‌ها، فیلدها، چک‌باکس، فهرست بازشو، هشدار، اعلان موقت، نشان وضعیت، صفحه‌بندی RTL با فلش بیرونی، تب، پنجرهٔ گفت‌وگو و تاریخ‌گیر شمسی.",
      "پوستهٔ واحد و پارامتریک AppShell (منوی کناری یا بالایی، حالت موبایل و فوتر اختیاری).",
      "بهداشت کامل کنترل‌ها: ممنوعیت تگ خام HTML، رنگ ثابت و جهت فیزیکی در فایل‌های تألیفی.",
    ],
    why:"تمام صفحات محصول روی یک قاب ثابت و با کنترل‌های هم‌قد، تراز و استاندارد ساخته می‌شوند.",
  },
  {
    title:"۵. الگوهای ترکیبی قابل استفادهٔ مجدد",
    items:[
      "الگوهای پرکاربرد محصول با React/TypeScript و CSS Modules و API عمومی مستقل از دامنه.",
      "تزریق متن و دادهٔ واقعی محصول فقط در فایل نمونه‌های گالری (showcases.tsx).",
      "پوشش ۴ حالت عادی، بارگذاری، خالی و خطا با سوییچر، نمای مقایسهٔ کنار هم، انطباق موبایل ۳۹۰px و پیروی یکدست از تم سراسری.",
    ],
    why:"دکمه و فیلد تکی کافی نیست؛ ایجنت UI/UX به الگوهای آماده، عمومی و آزموده‌شده در حالت‌های مرزی نیاز دارد.",
  },
  {
    title:"۶. راهنمای مصرف و قرارداد تحویل",
    items:[
      "کارت‌های بصری «باید / نباید» شامل قواعد پایه و قواعد اختصاصی غیرتکراری محصول با فعل جمع محترمانه.",
      "قرارداد ماشینی ds-contract.json (مسیر نصب، alias، وابستگی‌ها، ترتیب CSS، فایل DTCG و exports عمومی).",
      "مستندات USAGE.md، decisions-log.md و اسکریپت install-design-system.mjs با حفظ custom-overrides.css مصرف‌کننده.",
    ],
    why:"ایجنت بعدی نام کامپوننت‌ها و ورودی‌ها را حدس نمی‌زند و بسته بدون خطا نصب و به‌روزرسانی می‌شود.",
  },
  {
    title:"۷. حاکمیت، کنترل کیفیت و تحویل ZIP",
    items:[
      "حاکمیت سه‌سطحی (Tier 1 خودکار؛ Tier 2 و Tier 3 نیازمند تأیید صریح) و قفل هش SHA-256 برنامه.",
      "۶ گیت خودکار: محتوا و مرز کنترل‌های ۳۹۰px، پوسته و Pagination RTL، کنتراست AA، eslint --max-warnings=0، axe-core و سلامت هش سورس.",
      "بسته‌بندی ZIP نسخه‌دار (design-system/ و nasr-app/) و آزمون نصب/بیلد/رندر مستقل (verify-consumer-handoff.mjs).",
    ],
    why:"هیچ کدی بدون تأیید PM ساخته نمی‌شود و سلامت مصرف بسته در پروژهٔ مستقل پیش از تحویل اثبات می‌گردد.",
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
            <span>{layers[0][1]}</span>
            <StatusBadge tone="info">۷ لایهٔ استاندارد · پوشش ما و مرز دامنه</StatusBadge>
          </summary>
          <div className={styles.scopeBody}>
            <div>
              <h3>یک دیزاین‌سیستم استاندارد نرم‌افزاری شامل چیست؟</h3>
              <p className={styles.scopeLead}>برای شفافیت و ارزیابی بی‌طرفانه، ۷ لایهٔ استاندارد یک دیزاین‌سیستم نرم‌افزاری و سطح پوشش واقعی این ایجنت در کنار هم آمده‌اند:</p>
              <div className={styles.standardGrid}>
                {standardLayers.map(({title,status,tone,summary})=><div className={styles.standardItem} key={title}>
                  <div className={styles.standardHead}><strong>{title}</strong><StatusBadge tone={tone}>{status}</StatusBadge></div>
                  <p>{summary}</p>
                </div>)}
              </div>
            </div>
            <div>
              <div className={styles.coverageBanner}>
                <h3>موارد پوشش‌داده‌شده در این ایجنت</h3>
                <p>کارت‌های برجستهٔ زیر دقیقاً نشان می‌دهند در این خروجی چه قابلیت‌هایی به‌صورت عملی تولید و اعتبارسنجی می‌شوند و دلیل وجود هر بخش چیست:</p>
              </div>
              <div className={styles.coverageList}>
                {agentCoverage.map(({title,items,why})=><div className={styles.coverageRow} key={title}>
                  <div className={styles.coverageTitle}><strong>{title}</strong></div>
                  <ul>{items.map(point=><li key={point}>{point}</li>)}</ul>
                  <div className={styles.coverageWhy}><strong>چرا این بخش؟</strong><p>{why}</p></div>
                </div>)}
              </div>
              <div className={styles.outOfScope}>
                <strong>موارد خارج از دامنهٔ این ایجنت (مراحل بعد)</strong>
                <p>همگام‌سازی فایل‌های Figma و ابزارهای گرافیکی، طراحی لوگو و تصویرسازی، توکن‌های حرکت/انیمیشن و صوت، پیاده‌سازی مسیر Build New خارج از کاتالوگ نصر، طراحی صفحات نهایی محصول، اتصال API/IAM واقعی، آزمون صفحه‌خوان واقعی و پایش پذیرش (Adoption Analytics).</p>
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
