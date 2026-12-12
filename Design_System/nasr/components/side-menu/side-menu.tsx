import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ComponentType,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";

import { LinearArrowDown, LinearSearchNormal } from "../../icons/internal";
import styles from "./side-menu.module.css";

export type SideMenuTone = "inverse" | "main";
export type SideMenuItemLevel = 1 | 2;

export type SideMenuProps = HTMLAttributes<HTMLElement> & {
  tone?: SideMenuTone;
  collapsed?: boolean;
  children: ReactNode;
};

export function SideMenu({
  tone = "inverse",
  collapsed = false,
  className,
  children,
  ...rest
}: SideMenuProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <nav
      {...rest}
      className={classNames}
      data-tone={tone}
      data-collapsed={collapsed ? "true" : undefined}
    >
      {children}
    </nav>
  );
}

export type SideMenuHeaderProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  logo?: ReactNode;
  title: ReactNode;
  collapseControl?: ReactNode;
  children?: ReactNode;
};

export function SideMenuHeader({
  logo,
  title,
  collapseControl,
  className,
  children,
  ...rest
}: SideMenuHeaderProps) {
  const classNames = className ? `${styles.header ?? ""} ${className}` : styles.header;

  return (
    <div {...rest} className={classNames}>
      <div className={styles.brand}>
        {logo ? <span className={styles.brandLogo}>{logo}</span> : null}
        <span className={styles.brandTitle}>{title}</span>
      </div>
      {collapseControl ? <div className={styles.collapse}>{collapseControl}</div> : null}
      {children}
    </div>
  );
}

export type SideMenuSearchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size">;

export function SideMenuSearch({ className, ...rest }: SideMenuSearchProps) {
  const classNames = className ? `${styles.search ?? ""} ${className}` : styles.search;

  return (
    <div className={classNames}>
      <span className={styles.searchIcon}>
        <LinearSearchNormal />
      </span>
      <input {...rest} type="search" className={styles.searchInput} />
    </div>
  );
}

export type SideMenuSectionProps = HTMLAttributes<HTMLElement> & {
  title?: ReactNode;
  divided?: boolean;
  children: ReactNode;
};

export function SideMenuSection({
  title,
  divided = false,
  className,
  children,
  ...rest
}: SideMenuSectionProps) {
  const classNames = className ? `${styles.section ?? ""} ${className}` : styles.section;

  return (
    <section {...rest} className={classNames} data-divided={divided ? "true" : undefined}>
      {title ? <h2 className={styles.sectionTitle}>{title}</h2> : null}
      <ul className={styles.list}>{children}</ul>
    </section>
  );
}

export type SideMenuBodyProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function SideMenuBody({ className, children, ...rest }: SideMenuBodyProps) {
  const classNames = className ? `${styles.body ?? ""} ${className}` : styles.body;

  return (
    <div {...rest} className={classNames}>
      {children}
    </div>
  );
}

interface ItemShared {
  level?: SideMenuItemLevel;
  current?: boolean;
  expanded?: boolean;
  expandable?: boolean;
  icon?: ReactNode;
  badge?: ReactNode;
  children: ReactNode;
  nested?: ReactNode;
  className?: string;
}

type ItemLinkProps = ItemShared &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
    href: string;
    linkComponent?: ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;
  };

type ItemButtonProps = ItemShared &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    href?: undefined;
    linkComponent?: never;
  };

export type SideMenuItemProps = ItemLinkProps | ItemButtonProps;

export function SideMenuItem({
  level = 1,
  current = false,
  expanded = false,
  expandable = false,
  icon,
  badge,
  nested,
  className,
  children,
  linkComponent,
  ...rest
}: SideMenuItemProps) {
  const LinkComponent = linkComponent ?? "a";
  const itemClass = className ? `${styles.item ?? ""} ${className}` : styles.item;
  const content = (
    <>
      <span className={styles.itemStart}>
        {icon ? <span className={styles.itemIcon}>{icon}</span> : null}
        <span className={styles.itemLabel}>{children}</span>
      </span>
      <span className={styles.itemEnd}>
        {badge}
        {expandable ? (
          <span className={styles.chevron} data-expanded={expanded ? "true" : undefined}>
            <LinearArrowDown />
          </span>
        ) : null}
      </span>
    </>
  );

  const item = isLink(rest) ? (
    <LinkComponent
      {...rest}
      className={itemClass}
      data-level={String(level)}
      data-current={current ? "true" : undefined}
      aria-current={current ? "page" : undefined}
    >
      {content}
    </LinkComponent>
  ) : (
    <button
      {...rest}
      type={rest.type ?? "button"}
      className={itemClass}
      data-level={String(level)}
      data-current={current ? "true" : undefined}
      aria-expanded={expandable ? expanded : undefined}
    >
      {content}
    </button>
  );

  return (
    <li className={styles.entry}>
      {item}
      {expanded && nested ? (
        <div className={styles.nested}>
          <span className={styles.rail} aria-hidden="true" />
          <ul className={styles.nestedList}>{nested}</ul>
        </div>
      ) : null}
    </li>
  );
}

function isLink(
  rest: Omit<ItemLinkProps, keyof ItemShared | "linkComponent"> | Omit<ItemButtonProps, keyof ItemShared | "linkComponent">,
): rest is Omit<ItemLinkProps, keyof ItemShared | "linkComponent"> {
  return "href" in rest && typeof rest.href === "string";
}

export type SideMenuUserProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name" | "role"> & {
  avatar?: ReactNode;
  name: ReactNode;
  role?: ReactNode;
};

export function SideMenuUser({
  avatar,
  name,
  role,
  className,
  type = "button",
  ...rest
}: SideMenuUserProps) {
  const classNames = className ? `${styles.user ?? ""} ${className}` : styles.user;

  return (
    <button {...rest} type={type} className={classNames}>
      <span className={styles.userMeta}>
        {avatar ? <span className={styles.avatar}>{avatar}</span> : null}
        <span className={styles.userText}>
          <span className={styles.userName}>{name}</span>
          {role ? <span className={styles.userRole}>{role}</span> : null}
        </span>
      </span>
      <span className={styles.userChevron}>
        <LinearArrowDown />
      </span>
    </button>
  );
}
