"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <p className="brand-name">Nexa Food</p>
        </div>
        <div className="menu-label">Menu</div>
        <nav className="nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={link.match(pathname) ? "active" : undefined}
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
        >
          <SettingsIcon className="nav-icon" />
          <span>Settings</span>
        </Link>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
