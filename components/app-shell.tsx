"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BuyMaterialsIcon,
  DashboardIcon,
  DispatchIcon,
  FinishedGoodsIcon,
  HistoryIcon,
  OrdersIcon,
  ProductionIcon,
  RawMaterialsIcon,
  ReportsIcon,
  SettingsIcon,
} from "@/components/nav-icons";
import { readHiddenTabs } from "@/lib/menu";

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
    match: (path: string) => path === "/raw-materials",
  },
  {
    href: "/raw-materials/buy-materials",
    label: "Buy Materials",
    icon: BuyMaterialsIcon,
    match: (path: string) => path.startsWith("/raw-materials/buy-materials"),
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
    match: (path: string) => path.startsWith("/dispatch"),
  },
  {
    href: "/history",
    label: "Order History",
    icon: HistoryIcon,
    match: (path: string) => path.startsWith("/history"),
  },
  {
    href: "/reports",
    label: "Reports",
    icon: ReportsIcon,
    match: (path: string) => path.startsWith("/reports"),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: SettingsIcon,
    match: (path: string) => path.startsWith("/settings"),
  },
];

function BrandLogo({ size }: { size: number }) {
  return (
    <Image
      src="/nexa-food-logo.jpg"
      alt=""
      width={size}
      height={size}
      className="brand-logo"
    />
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const update = () => {
      setMobile(media.matches);
      if (!media.matches) setOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const sync = () => setHidden(readHiddenTabs());
    sync();
    window.addEventListener("nexa-menu", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("nexa-menu", sync);
      window.removeEventListener("storage", sync);
    };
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
      const focusable = sidebarRef.current?.querySelectorAll<HTMLElement>("a, button");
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, mobile]);

  const drawerHidden = mobile && !open;
  const visibleLinks = links.filter(
    (link) => link.href === "/settings" || !hidden.includes(link.href),
  );

  return (
    <div className={`app-shell shell${open ? " nav-open" : ""}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="mobile-topbar topbar">
        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-label="Open menu"
          onClick={() => setOpen(true)}
        >
          <span className="sr-only">Menu</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <Link href="/" className="topbar-brand">
          <BrandLogo size={36} />
          Nexa Food
        </Link>
        <div className="topbar-spacer" aria-hidden="true" />
      </header>
      <button
        className="nav-backdrop"
        type="button"
        aria-label="Close menu overlay"
        onClick={() => setOpen(false)}
      />
      <aside
        ref={sidebarRef}
        className="sidebar-rail sidebar"
        aria-hidden={drawerHidden}
        inert={drawerHidden}
        role={mobile && open ? "dialog" : undefined}
        aria-modal={mobile && open ? true : undefined}
        aria-label={mobile && open ? "Menu" : undefined}
      >
        <div className="sidebar-brand brand">
          <Link href="/" className="brand-link">
            <BrandLogo size={40} />
            <span className="brand-name">Nexa Food</span>
          </Link>
          <button
            className="drawer-close"
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <nav className="sidebar-nav nav" aria-label="Primary">
          <p className="sidebar-nav-label menu-label">Menu</p>
          <ul>
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active = link.match(pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`sidebar-link${active ? " is-active active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <Icon className="nav-icon" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="sidebar-foot">Production floor · Linked orders</p>
      </aside>
      <div className="app-shell-main workspace">
        <main className="app-main main" id="main-content" inert={mobile && open}>
          {children}
        </main>
      </div>
    </div>
  );
}
