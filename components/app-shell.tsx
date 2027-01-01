"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BrandMark,
  BuyMaterialsIcon,
  DashboardIcon,
  DispatchIcon,
  FinishedGoodsIcon,
  OrdersIcon,
  ProductionIcon,
  RawMaterialsIcon,
  ReportsIcon,
  SettingsIcon,
} from "@/components/nav-icons";

const links = [
  { href: "/", label: "Dashboard", icon: DashboardIcon, match: (path: string) => path === "/" },
  {
    href: "/orders",
    label: "Orders",
    icon: OrdersIcon,
    match: (path: string) => path.startsWith("/orders"),
  },
  {
    href: "/production",
    label: "Production",
    icon: ProductionIcon,
    match: (path: string) => path.startsWith("/production"),
  },
  {
    href: "/raw-materials",
    label: "Raw Materials",
    icon: RawMaterialsIcon,
    match: (path: string) => path.startsWith("/raw-materials"),
  },
  {
    href: "/buy-materials",
    label: "Buy Materials",
    icon: BuyMaterialsIcon,
    match: (path: string) => path.startsWith("/buy-materials"),
  },
  {
    href: "/finished-goods",
    label: "Finished Goods",
    icon: FinishedGoodsIcon,
    match: (path: string) => path.startsWith("/finished-goods"),
  },
  {
    href: "/dispatch",
    label: "Dispatch",
    icon: DispatchIcon,
    match: (path: string) => path.startsWith("/dispatch") || path.startsWith("/loads"),
  },
  {
    href: "/reports",
    label: "Reports",
    icon: ReportsIcon,
    match: (path: string) => path.startsWith("/reports") || path.startsWith("/daily"),
  },
];

function pageTitle(path: string) {
  if (path === "/") return "Dashboard";
  if (path.startsWith("/orders/korean")) return "Korean Order";
  if (path.startsWith("/orders/dabulla")) return "Dabulla Veggies";
  if (path.startsWith("/orders")) return "Orders";
  if (path.startsWith("/production")) return "Production";
  if (path.startsWith("/raw-materials")) return "Raw Materials";
  if (path.startsWith("/buy-materials")) return "Buy Materials";
  if (path.startsWith("/finished-goods")) return "Finished Goods";
  if (path.startsWith("/loads")) return "Load records";
  if (path.startsWith("/dispatch")) return "Dispatch";
  if (path.startsWith("/daily")) return "Daily report";
  if (path.startsWith("/reports")) return "Reports";
  if (path.startsWith("/settings")) return "Settings";
  return "Nexa Food";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 980px)");
    const update = () => {
      setMobile(media.matches);
      if (!media.matches) setOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open || !mobile) return;
    const frame = window.requestAnimationFrame(() => {
      sidebarRef.current?.querySelector("a")?.focus();
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = sidebarRef.current?.querySelectorAll<HTMLElement>("a");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, mobile]);

  const drawerHidden = mobile && !open;

  return (
    <div className={`shell${open ? " nav-open" : ""}`}>
      <button
        className="nav-backdrop"
        type="button"
        aria-label="Close menu"
        onClick={() => setOpen(false)}
      />
      <aside
        ref={sidebarRef}
        className="sidebar"
        aria-hidden={drawerHidden}
        inert={drawerHidden}
        role={mobile && open ? "dialog" : undefined}
        aria-modal={mobile && open ? true : undefined}
        aria-label={mobile && open ? "Menu" : undefined}
      >
        <div className="brand">
          <BrandMark />
          <p className="brand-name">Nexa Food</p>
        </div>
        <div className="menu-label">Menu</div>
        <nav className="nav">
          {links.map((link) => {
            const Icon = link.icon;
            const active = link.match(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? "active" : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon className="nav-icon" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <Link
          href="/settings"
          className={`settings-link${pathname.startsWith("/settings") ? " active" : ""}`}
          aria-current={pathname.startsWith("/settings") ? "page" : undefined}
          onClick={() => setOpen(false)}
        >
          <SettingsIcon className="nav-icon" />
          <span>Settings</span>
        </Link>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() =>
              setOpen((value) => {
                const next = !value;
                if (next) {
                  window.setTimeout(() => {
                    sidebarRef.current?.querySelector("a")?.focus();
                  }, 40);
                }
                return next;
              })
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div>
            <p className="topbar-kicker">Factory operations</p>
            <p className="topbar-title">{pageTitle(pathname)}</p>
          </div>
        </header>
        <main className="main" inert={mobile && open}>
          {children}
        </main>
      </div>
    </div>
  );
}
