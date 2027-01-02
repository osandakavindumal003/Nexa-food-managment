export const MENU_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/orders", label: "Orders" },
  { href: "/production", label: "Production" },
  { href: "/raw-materials", label: "Raw Materials" },
  { href: "/raw-materials/buy-materials", label: "Buy Materials" },
  { href: "/finished-goods", label: "Finished Goods" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/history", label: "Order History" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
] as const;

export const MENU_STORAGE_KEY = "nexa-hidden-tabs";

export function readHiddenTabs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MENU_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeHiddenTabs(hidden: string[]) {
  window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(hidden));
  window.dispatchEvent(new Event("nexa-menu"));
}
