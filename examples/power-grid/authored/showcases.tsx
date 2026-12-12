"use client";
import { type ReactNode } from "react";
import { StatusBadge, TextField } from "@/design-system";
import { SearchableQueue, StatusTimeline, AvailabilityCard, BlockedAction, type Column, type PatternState } from "@/design-system/patterns";
import type { Showcase } from "./page";

const copy = {loading:"در حال دریافت اطلاعات…", empty:"اطلاعاتی برای نمایش وجود ندارد.", error:"دریافت اطلاعات ناموفق بود.", retry:"تلاش دوباره"};
const incidents = [
  {id:"FD-204-N", severity:"بحرانی · خطر جانی", rank:1, elapsed:"۰۰:۱۸:۲۲", load:"۳۵۰", tone:"danger" as const},
  {id:"FD-132-M", severity:"بالا", rank:2, elapsed:"۰۰:۳۴:۱۰", load:"۲۲۰", tone:"warning" as const},
  {id:"FD-218-A", severity:"متوسط", rank:3, elapsed:"۰۰:۱۲:۰۵", load:"۱۸۰", tone:"info" as const},
  {id:"FD-090-B", severity:"نگهداری برنامه‌ریزی‌شده", rank:4, elapsed:"۰۰:۰۴:۰۰", load:"۷۰", tone:"neutral" as const},
];
type Incident = typeof incidents[number];
const columns: Column<Incident>[] = [
  {id:"severity", heading:"شدت", render: row => <StatusBadge tone={row.tone}>{row.severity}</StatusBadge>},
  {id:"feeder", heading:"فیدر", render: row => <bdi dir="ltr">{row.id}</bdi>},
  {id:"load", heading:"بار", render: row => row.load},
  {id:"duration", heading:"مدت خاموشی", render: row => <bdi dir="ltr">{row.elapsed}</bdi>},
];
function showcase(id: string,title: string, render:(state:PatternState,retry?:()=>void)=>ReactNode): Showcase {
  return {id,title,states:{default:render("default"),loading:render("loading"),empty:render("empty"),error:retry=>render("error",retry)}};
}
export const showcases: Showcase[] = [
  showcase("incident-queue","صف حوادث",(state,onRetry)=><SearchableQueue {...{state,copy,onRetry,columns}} items={incidents} getKey={row=>row.id} label="صف حوادث شبکه" search={{label:"جست‌وجوی فیدر",actionLabel:"جست‌وجو",matches:(row,q)=>row.id.toLowerCase().includes(q.toLowerCase())}} filter={{label:"شدت حادثه",options:[{value:"all",label:"همه"},{value:"critical",label:"بحرانی"}],matches:(row,v)=>v==="all"||row.rank===1}} sort={{label:"مرتب‌سازی",options:[{value:"severity",label:"اولویت خطر"},{value:"id",label:"شناسه فیدر"}],compare:(a,b,v)=>v==="severity"?a.rank-b.rank:a.id.localeCompare(b.id)}}/>),
  showcase("field-mission","مأموریت میدانی",(state,onRetry)=><StatusTimeline {...{state,copy,onRetry}} items={[
    {id:"dispatch",title:"اعزام اکیپ",date:"۱۴۰۵/۰۹/۲۱"},
    {id:"arrival",title:"حضور در محل",current:true,status:{tone:"warning",label:"در حال رفع عیب"},details:"فیدر FD-204-N؛ زمان پایان هنوز مشخص نیست."},
    {id:"finish",title:"ثبت خروج ایمن",details:"پس از پایان عملیات و بررسی الزامات ایمنی"},
  ]}/>),
  showcase("safety-lock","چک‌لیست و قفل ایمنی",(state,onRetry)=><BlockedAction {...{state,copy,onRetry}} label="بررسی موانع فیدر FD-204-N" blockers={["اکیپ شمال — حضور فعال روی فیدر", "اکیپ تعمیرات — خروج تأیید نشده"]} checklist={["خروج همه نیروها ثبت شده است", "اتصال زمین موقت جمع‌آوری شده است"]} actionLabel="بستن گروهی گزارش‌ها"/>),
  showcase("public-status","استعلام مشترک",(state,onRetry)=><><TextField aria-label="شناسه اشتراک ۱۳ رقمی" placeholder="شناسه اشتراک ۱۳ رقمی" /><AvailabilityCard {...{state,copy,onRetry}} title="وضعیت خاموشی" status="در حال بررسی میدانی" tone="warning" message="زمان وصل هنوز مشخص نیست. آخرین به‌روزرسانی: ۱۰:۳۰" action={{label:"استعلام دوباره",disabled:false,onClick:()=>{}}}/></>),
];
