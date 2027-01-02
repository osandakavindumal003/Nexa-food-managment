"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { deleteHistory, updateHistory } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { formatClock, formatDate, formatNumber } from "@/lib/format";
import type { HistoryRow } from "@/lib/types";

type Snapshot = {
  status?: string;
  loading?: string;
  cartons?: string;
  moq?: string;
  loadedCartons?: string;
  loadPacks?: string;
  cartonsLeft?: string;
  packsLeft?: string;
  fill?: string;
  loadLots?: string;
  products?: Record<string, string>[];
  dispatch?: Record<string, string>[];
  loads?: Record<string, string>[];
  production?: Record<string, string>[];
  rawMaterials?: Record<string, string>[];
  wastage?: Record<string, string>[];
};

function loadCount(row: HistoryRow) {
  const snapshot = row.snapshot as Snapshot | undefined;
  return snapshot?.loads?.length ?? 0;
}

function savedLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "—";
  return date.toLocaleString("en-GB", {
    timeZone: "Asia/Colombo",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryBoard({ rows }: { rows: HistoryRow[] }) {
  const [editing, setEditing] = useState<HistoryRow | null>(null);
  const [viewing, setViewing] = useState<HistoryRow | null>(null);
  const [orderFilter, setOrderFilter] = useState("all");
  const panelRef = useRef<HTMLElement>(null);
  const orderNames = useMemo(
    () => [...new Map(rows.map((row) => [row.orderId, row.orderName])).entries()],
    [rows],
  );
  const visible = useMemo(
    () => rows.filter((row) => orderFilter === "all" || row.orderId === orderFilter),
    [rows, orderFilter],
  );
  const orders = new Set(rows.map((row) => row.orderId)).size;
  const latest = rows[0]?.dispatchOn ?? "—";
  const loads = rows.reduce((sum, row) => sum + loadCount(row), 0);
  const snapshot = (viewing?.snapshot ?? null) as Snapshot | null;

  useEffect(() => {
    if (!viewing) return;
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [viewing]);

  function actions(row: HistoryRow) {
    return (
      <div className="row-actions">
        <button className="btn secondary" type="button" onClick={() => setViewing(row)}>
          View
        </button>
        <button className="btn secondary" type="button" onClick={() => setEditing(row)}>
          Edit
        </button>
        <ConfirmForm
          action={deleteHistory}
          label="Delete"
          className="btn danger"
          message="Delete this history snapshot?"
          hidden={{ id: row.id }}
        />
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Dispatch archive</p>
          <h1>Order History</h1>
        </div>
        <div className="orders-head-actions">
          <ExportDialog
            tables={[
              {
                title: "Order History",
                columns: ["Snapshot", "Order type", "Dispatch date", "Saved", "Order status", "Loading time"],
                rows: visible.map((row) => [
                  String(row.id),
                  row.orderName,
                  row.dispatchOn ?? "",
                  savedLabel(row.createdAt),
                  row.status,
                  row.loadingSeconds ? formatClock(row.loadingSeconds).hours : "—",
                ]),
              },
            ]}
          />
        </div>
      </div>
      <Metrics
        items={[
          { label: "Snapshots", value: formatNumber(rows.length) },
          { label: "Orders", value: formatNumber(orders) },
          { label: "Latest", value: latest === "—" ? "—" : formatDate(latest) },
          { label: "Loads", value: formatNumber(loads) },
        ]}
      />
      <div className="seg-group order-filters" role="tablist" aria-label="History order">
        <button
          type="button"
          role="tab"
          aria-selected={orderFilter === "all"}
          className={`tab-pill${orderFilter === "all" ? " is-active active" : ""}`}
          onClick={() => setOrderFilter("all")}
        >
          All
        </button>
        {orderNames.map(([id, name]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={orderFilter === id}
            className={`tab-pill${orderFilter === id ? " is-active active" : ""}`}
            onClick={() => setOrderFilter(id)}
          >
            {name}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <div className="empty-card">No order history yet.</div>
      ) : (
        <>
          <div className="table-wrap history-table">
            <table>
              <thead>
                <tr>
                  <th>Snapshot</th>
                  <th>Order type</th>
                  <th>Dispatch date</th>
                  <th>Saved</th>
                  <th>Order status</th>
                  <th>Loading time</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const clock = formatClock(row.loadingSeconds);
                  return (
                    <tr key={row.id}>
                      <td>#{row.id}</td>
                      <td>{row.orderName}</td>
                      <td>{row.dispatchOn ? formatDate(row.dispatchOn) : "—"}</td>
                      <td>{savedLabel(row.createdAt)}</td>
                      <td>{row.status}</td>
                      <td>{row.loadingSeconds ? `${clock.hours}:${clock.minutes}:${clock.seconds}` : "—"}</td>
                      <td>{actions(row)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="history-cards">
            {visible.map((row) => (
              <article className="card history-card" key={row.id}>
                <div className="history-card-top">
                  <div>
                    <p className="orders-kicker">Snapshot #{row.id}</p>
                    <h2>{row.orderName}</h2>
                  </div>
                  <span className={`status-pill ${row.status.toLowerCase()}`}>{row.status}</span>
                </div>
                <p className="history-card-meta">
                  Dispatch {row.dispatchOn ? formatDate(row.dispatchOn) : "—"} · Saved {savedLabel(row.createdAt)}
                </p>
                {actions(row)}
              </article>
            ))}
          </div>
        </>
      )}
      {viewing && snapshot ? (
        <section ref={panelRef} className="panel card history-snapshot">
          <div className="toolbar-row">
            <h2>Order History snapshot</h2>
            <button className="btn secondary" type="button" onClick={() => setViewing(null)}>
              Close panel
            </button>
          </div>
          <p className="muted">
            {viewing.orderName} · {viewing.dispatchOn ? formatDate(viewing.dispatchOn) : "—"} · {viewing.status} ·{" "}
            {snapshot.loading ?? "—"}
          </p>
          <Metrics
            items={[
              { label: "Cartons", value: snapshot.cartons ?? "—" },
              { label: "MOQ", value: snapshot.moq ?? "—" },
              { label: "Loaded cartons", value: snapshot.loadedCartons ?? "—" },
              { label: "Load packs", value: snapshot.loadPacks ?? "—" },
              { label: "Cartons left", value: snapshot.cartonsLeft ?? "—" },
              { label: "Packs left", value: snapshot.packsLeft ?? "—" },
              { label: "Fill", value: snapshot.fill ?? "—" },
              { label: "Load lots", value: snapshot.loadLots ?? "—" },
            ]}
          />
          <SnapshotTable title="Products" rows={snapshot.products ?? []} columns={["ID", "NAME", "PACK", "PACKS/CARTON", "CARTONS", "MOQ", "PAID"]} />
          <SnapshotTable title="Dispatch lines" rows={snapshot.dispatch ?? []} columns={["PRODUCT", "PACK", "CARTON", "PACKS/CARTON", "CARTONS", "MOQ", "LOADED", "LOAD"]} />
          <SnapshotTable title="Load lots" rows={snapshot.loads ?? []} columns={["PRODUCT", "PACK", "CARTON", "PACKS/CARTON", "CARTONS LOAD", "LOAD"]} empty="No load lots in this snapshot." />
          <SnapshotTable title="Production entries" rows={snapshot.production ?? []} columns={["DATE", "PRODUCT", "WITH LABEL", "WITHOUT LABEL", "RAW KG", "PROD KG", "WASTE KG"]} />
          <SnapshotTable title="Raw materials" rows={snapshot.rawMaterials ?? []} columns={["DATE", "PRODUCT", "QUANTITY", "NOTES"]} empty="No raw material entries in this snapshot." />
          <SnapshotTable title="Wastage" rows={snapshot.wastage ?? []} columns={["DATE", "PRODUCT", "QUANTITY", "NOTES"]} />
        </section>
      ) : null}
      {editing ? (
        <Modal title="Edit history" onClose={() => setEditing(null)}>
          <form action={updateHistory} className="form-grid">
            <input type="hidden" name="id" value={editing.id} />
            <div className="field">
              <label>Dispatch date</label>
              <input type="date" name="dispatchOn" defaultValue={editing.dispatchOn ?? ""} />
            </div>
            <div className="field">
              <label>Order status</label>
              <input name="status" defaultValue={editing.status} />
            </div>
            <button className="btn" type="submit">
              Save
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

function SnapshotTable({
  title,
  rows,
  columns,
  empty = "No rows in this snapshot.",
}: {
  title: string;
  rows: Record<string, string>[];
  columns: string[];
  empty?: string;
}) {
  const keys = columns;
  return (
    <section style={{ marginTop: 16 }}>
      <h3>{title}</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {keys.map((key) => (
                <th key={key}>{key}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(keys.length, 1)}>{empty}</td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index}>
                  {keys.map((key) => (
                    <td key={key}>{row[key] ?? "—"}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
