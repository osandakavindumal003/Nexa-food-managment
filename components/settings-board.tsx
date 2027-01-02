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

function EyeIcon({ off }: { off?: boolean }) {
  return (
    <svg className="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.4" />
      {off ? <path d="M4 20 20 4" /> : null}
    </svg>
  );
}

export function SettingsBoard() {
  const hidden = JSON.parse(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)) as string[];

  function toggle(href: string) {
    if (href === "/settings") return;
    const next = hidden.includes(href) ? hidden.filter((item) => item !== href) : [...hidden, href];
    writeHiddenTabs(next);
  }

  return (
    <section className="panel card">
      <h2 className="menu-row-label">
        <EyeIcon />
        Menu tabs
      </h2>
      <p className="muted">Tap a tab to show or hide it in the menu. Settings stays visible.</p>
      <div className="row-actions" style={{ margin: "12px 0" }}>
        <button className="btn secondary" type="button" onClick={() => writeHiddenTabs([])}>
          Show all
        </button>
      </div>
      <div className="menu-grid">
      {MENU_ITEMS.map((item) => {
        const visible = item.href === "/settings" || !hidden.includes(item.href);
        return (
          <button
            key={item.href}
            className={`menu-row${visible ? "" : " is-hidden"}`}
            type="button"
            onClick={() => toggle(item.href)}
            disabled={item.href === "/settings"}
            aria-pressed={visible}
          >
            <span className="menu-row-label">
              <EyeIcon off={!visible} />
              {item.label}
            </span>
            <span className="menu-row-state">{visible ? "Visible" : "Hidden"}</span>
          </button>
        );
      })}
      </div>
    </section>
  );
}
