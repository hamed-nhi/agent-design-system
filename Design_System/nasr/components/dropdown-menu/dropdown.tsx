"use client";

import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { Search } from "../search";
import { LinearTickCircle } from "../../icons/internal";
import styles from "./dropdown.module.css";

export type DropdownScreen = "desktop" | "mobile";

export interface DropdownProps {
  trigger: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  screen?: DropdownScreen;
  className?: string;
  children: ReactNode;
}

interface DropdownContextValue {
  activeId: string | null;
  setActiveId: (id: string) => void;
  closeAfterSelect: () => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function optionDomId(listId: string, index: number) {
  return `${listId}-option-${String(index)}`;
}

export function Dropdown({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  searchable = false,
  searchValue,
  onSearchChange,
  searchLabel = "جستجو",
  screen = "desktop",
  className,
  children,
}: DropdownProps) {
  const listId = useId();
  const triggerId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerSlotRef = useRef<HTMLDivElement>(null);
  const triggerControlRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [activeId, setActiveId] = useState<string | null>(null);
  const isOpen = open ?? uncontrolledOpen;

  const optionItems = Children.toArray(children);
  const optionIds = optionItems.map((_, index) => optionDomId(listId, index));
  const selectedOptionIndex = optionItems.findIndex(
    (child) => isValidElement(child) && (child.props as { selected?: boolean }).selected === true,
  );
  const fallbackOptionId = optionIds[selectedOptionIndex] ?? optionIds[0] ?? null;
  const resolvedActiveId = isOpen
    ? activeId && optionIds.includes(activeId)
      ? activeId
      : fallbackOptionId
    : null;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) {
        setActiveId(null);
      }
      if (open === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  const optionElements = useCallback((): HTMLElement[] => {
    if (!listRef.current) {
      return [];
    }
    return Array.from(listRef.current.querySelectorAll<HTMLElement>('[role="option"]'));
  }, []);

  const focusTrigger = useCallback(() => {
    triggerControlRef.current?.focus();
  }, []);

  const closeAfterSelect = useCallback(() => {
    setOpen(false);
    focusTrigger();
  }, [focusTrigger, setOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }
      event.preventDefault();
      setOpen(false);
      focusTrigger();
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [focusTrigger, isOpen, setOpen]);

  useLayoutEffect(() => {
    const slot = triggerSlotRef.current;
    if (!slot) {
      return;
    }
    const childControl = slot.querySelector<HTMLElement>("button, input, a[href], [role='button']");
    if (childControl) {
      slot.removeAttribute("role");
      slot.removeAttribute("tabindex");
      slot.removeAttribute("aria-expanded");
      slot.removeAttribute("aria-haspopup");
      slot.removeAttribute("aria-controls");
    } else {
      slot.setAttribute("role", "button");
      slot.tabIndex = 0;
    }
    const control = childControl ?? slot;
    triggerControlRef.current = control;
    if (control instanceof HTMLInputElement) control.setAttribute("role", "combobox");
    control.setAttribute("aria-expanded", isOpen ? "true" : "false");
    control.setAttribute("aria-haspopup", "listbox");
    control.setAttribute("aria-controls", listId);
  }, [isOpen, listId, trigger]);

  // Keep the design width where it fits; narrow panels and scroll containers bound the popup.
  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!root || !panel) return;
    const boundaries: HTMLElement[] = [];
    for (let node = root.parentElement; node; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== "visible") boundaries.push(node);
    }
    function fitWidth() {
      if (!root || !panel) return;
      let left = 0;
      let right = document.documentElement.clientWidth;
      for (const node of boundaries) {
        const box = node.getBoundingClientRect();
        left = Math.max(left, box.left + node.clientLeft);
        right = Math.min(right, box.left + node.clientLeft + node.clientWidth);
      }
      const anchor = root.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      const shift = Number.parseFloat(panel.style.getPropertyValue("--dropdown-shift-x")) || 0;
      const start = box.left - shift;
      const end = box.right - shift;
      const rightAligned =
        Math.abs(end - anchor.right) < Math.abs(start - anchor.left) ||
        (Math.abs(end - anchor.right) === Math.abs(start - anchor.left) &&
          getComputedStyle(root).direction === "rtl");
      const edge = rightAligned ? end : start;
      const bounded = Math.max(left, Math.min(right, edge));
      const available = Math.max(0, rightAligned ? bounded - left : right - bounded);
      panel.style.setProperty("--dropdown-available-width", `${String(Math.floor(available))}px`);
      panel.style.setProperty("--dropdown-shift-x", `${String(bounded - edge)}px`);
    }
    fitWidth();
    const observer = new ResizeObserver(fitWidth);
    observer.observe(root);
    boundaries.forEach((node) => {
      observer.observe(node);
    });
    window.addEventListener("resize", fitWidth);
    document.addEventListener("scroll", fitWidth, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fitWidth);
      document.removeEventListener("scroll", fitWidth, true);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    if (searchable) {
      searchRef.current?.focus();
      return;
    }
    listRef.current?.focus();
  }, [isOpen, searchable]);

  function toggle() {
    setOpen(!isOpen);
  }

  function moveToIndex(index: number) {
    const options = optionElements();
    if (options.length === 0) {
      return;
    }
    const next = options[Math.max(0, Math.min(options.length - 1, index))];
    if (!next) {
      return;
    }
    setActiveId(next.id);
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function activeIndex() {
    return optionElements().findIndex((option) => option.id === resolvedActiveId);
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const options = optionElements();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const index = activeIndex();
      moveToIndex(index < 0 ? 0 : index + 1);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const index = activeIndex();
      moveToIndex(index < 0 ? options.length - 1 : index - 1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      moveToIndex(0);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      moveToIndex(options.length - 1);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const active = options.find((option) => option.id === resolvedActiveId);
      active?.click();
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      listRef.current?.focus();
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    if (!isOpen) {
      setOpen(true);
      return;
    }
    listRef.current?.focus();
  }

  function handleRootMouseDown(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
    if (target.closest("input, textarea, select, button, a[href]")) {
      return;
    }
    event.preventDefault();
  }

  function handleRootBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) {
      return;
    }
    setOpen(false);
  }

  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <DropdownContext.Provider
      value={{
        activeId: resolvedActiveId,
        setActiveId,
        closeAfterSelect,
      }}
    >
      <div
        ref={rootRef}
        className={classNames}
        data-screen={screen}
        onMouseDown={handleRootMouseDown}
        onBlur={handleRootBlur}
      >
        <div
          ref={triggerSlotRef}
          id={triggerId}
          className={styles.triggerSlot}
          onClick={(event) => {
            if (!event.defaultPrevented) {
              toggle();
            }
          }}
          onKeyDown={(event) => {
            if (!event.defaultPrevented) {
              if (
                event.target === event.currentTarget &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                toggle();
              }
              handleTriggerKeyDown(event);
            }
          }}
        >
          {trigger}
        </div>
        <div ref={panelRef} className={styles.panel} hidden={!isOpen} data-screen={screen}>
          {searchable ? (
            <div className={styles.search}>
              <Search
                ref={searchRef}
                appearance="simple"
                size="medium"
                screen={screen}
                aria-label={searchLabel}
                placeholder={searchLabel}
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>
          ) : null}
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={isOpen ? 0 : -1}
            aria-labelledby={triggerId}
            aria-activedescendant={resolvedActiveId ?? undefined}
            className={styles.list}
            onKeyDown={handleListKeyDown}
          >
            {optionItems.map((child, index) => {
              if (!isValidElement(child) || child.type !== DropdownOption) {
                return child;
              }
              const props = child.props as DropdownOptionProps;
              return (
                <DropdownOption
                  {...props}
                  key={child.key ?? optionIds[index]}
                  id={optionIds[index]}
                />
              );
            })}
          </div>
        </div>
      </div>
    </DropdownContext.Provider>
  );
}

export type DropdownOptionProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-selected" | "children"
> & {
  selected?: boolean;
  disabled?: boolean;
  closeOnSelect?: boolean;
  hint?: ReactNode;
  children: ReactNode;
};

export function DropdownOption({
  id,
  selected = false,
  disabled = false,
  closeOnSelect = true,
  hint,
  className,
  children,
  onClick,
  onMouseMove,
  onMouseDown,
  ...rest
}: DropdownOptionProps) {
  const generatedId = useId();
  const optionId = id ?? generatedId;
  const context = useContext(DropdownContext);
  const classNames = className ? `${styles.item ?? ""} ${className}` : styles.item;
  const active = context?.activeId === optionId;

  return (
    <div
      {...rest}
      id={optionId}
      role="option"
      tabIndex={-1}
      aria-selected={selected}
      aria-disabled={disabled}
      className={classNames}
      data-selected={selected ? "true" : undefined}
      data-active={active ? "true" : undefined}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown?.(event);
      }}
      onMouseMove={(event) => {
        if (!disabled) context?.setActiveId(optionId);
        onMouseMove?.(event);
      }}
      onClick={(event) => {
        if (disabled) return;
        onClick?.(event);
        if (closeOnSelect && !event.defaultPrevented) {
          context?.closeAfterSelect();
        }
      }}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
    >
      <span className={styles.itemLabel}>{children}</span>
      <span className={styles.itemAccessory} aria-hidden="true">
        {selected ? (
          <span className={styles.tick}>
            <LinearTickCircle />
          </span>
        ) : hint ? (
          <span className={styles.hint}>{hint}</span>
        ) : null}
      </span>
    </div>
  );
}
