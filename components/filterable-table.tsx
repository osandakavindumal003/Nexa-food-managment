"use client";

import { useEffect, useRef, useState } from "react";

export function FilterableTable({
  children,
  placeholder = "Search",
}: {
  children: React.ReactNode;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [empty, setEmpty] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const needle = query.trim().toLowerCase();
    const rows = wrap.querySelectorAll("tbody tr");
    let visible = 0;
    rows.forEach((row) => {
      const isTotal = row.classList.contains("total");
      const isEdit = row.classList.contains("edit-row");
      const show = isEdit
        ? !needle
        : isTotal
          ? !needle
          : !needle || (row.textContent?.toLowerCase() ?? "").includes(needle);
      (row as HTMLElement).hidden = !show;
      if (show && !isTotal && !isEdit) visible += 1;
    });
    setEmpty(Boolean(needle) && visible === 0);
  }, [query, children]);

  return (
    <div>
      <div className="toolbar">
        <label className="search-field">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
          />
        </label>
      </div>
      <div ref={wrapRef}>{children}</div>
      {empty ? <p className="empty-note">No matching rows.</p> : null}
    </div>
  );
}
