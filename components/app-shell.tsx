"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/orders/korean", label: "Korean Order", group: "Orders" },
  { href: "/orders/dabulla", label: "Dabulla Veggies" },
  { href: "/production", label: "Production log", group: "Factory" },
  { href: "/reports", label: "Production report" },
  { href: "/daily", label: "Daily report" },
  { href: "/loads", label: "Load records", group: "Dispatch" },
  { href: "/dispatch", label: "Dispatch" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div>
            <h1>Nexa Food</h1>
            <p>Production management</p>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <div className="nav-item" key={link.href}>
              {link.group ? <div className="group">{link.group}</div> : null}
              <Link
                href={link.href}
                className={pathname === link.href ? "active" : undefined}
              >
                {link.label}
              </Link>
            </div>
          ))}
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
