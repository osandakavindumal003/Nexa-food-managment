"use client";

import { useSyncExternalStore } from "react";
import { MENU_ITEMS, readHiddenTabs, writeHiddenTabs } from "@/lib/menu";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("nexa-menu", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("nexa-menu", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot() {
  return JSON.stringify(readHiddenTabs());
}

function getServerSnapshot() {
  return "[]";
}

export function SettingsBoard() {
  const hidden = JSON.parse(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)) as string[];

  function toggle(href: string) {
    if (href === "/settings") return;
    const next = hidden.includes(href) ? hidden.filter((item) => item !== href) : [...hidden, href];
    writeHiddenTabs(next);
  }

  return (
    <section className="card">
      <h2>Menu tabs</h2>
      <div className="row-actions" style={{ marginBottom: 12 }}>
        <button className="btn secondary" type="button" onClick={() => writeHiddenTabs([])}>
          Show all
        </button>
        <button className="btn secondary" type="button" onClick={() => writeHiddenTabs([])}>
          Restore defaults
        </button>
      </div>
      {MENU_ITEMS.map((item) => {
        const visible = item.href === "/settings" || !hidden.includes(item.href);
        return (
          <button
            key={item.href}
            className="menu-row"
            type="button"
            onClick={() => toggle(item.href)}
            disabled={item.href === "/settings"}
          >
            <span>{item.label}</span>
            <span>{item.href === "/settings" ? "Always visible" : visible ? "Visible" : "Hidden"}</span>
          </button>
        );
      })}
    </section>
  );
}
