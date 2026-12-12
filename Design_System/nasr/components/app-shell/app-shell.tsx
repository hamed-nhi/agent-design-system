"use client";
import {useId, useRef, useState, type ReactNode} from "react";
import {Button} from "../button";
import styles from "./app-shell.module.css";

export interface AppShellProps {
  brand: ReactNode;
  actions?: ReactNode;
  links: readonly {href:string; label:string}[];
  activeHref: string;
  menuLabel: string;
  footer?: ReactNode;
  layout?: "side" | "top";
  children: ReactNode;
}
export function AppShell({brand,actions,links,activeHref,menuLabel,footer,layout="side",children}:AppShellProps) {
  const [open,setOpen]=useState(false);
  const id=useId();
  const toggle=useRef<HTMLSpanElement>(null);
  return <div className={styles.frame} data-layout={layout} data-open={open} onKeyDown={event=>{
    if(event.key==="Escape" && open){setOpen(false);toggle.current?.querySelector("button")?.focus();}
  }}>
    <header className={styles.bar}>
      <div className={styles.brand}>{brand}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
      <span className={styles.toggle} ref={toggle}><Button aria-controls={id} aria-expanded={open} onClick={()=>setOpen(value=>!value)}>{menuLabel}</Button></span>
    </header>
    <nav className={styles.navigation} id={id} aria-label={menuLabel}>{links.map(link=><a key={link.href} href={link.href} aria-current={link.href===activeHref?"page":undefined} onClick={()=>setOpen(false)}>{link.label}</a>)}</nav>
    <div className={styles.content}>{children}</div>{footer && <footer className={styles.footer}>{footer}</footer>}
  </div>;
}
