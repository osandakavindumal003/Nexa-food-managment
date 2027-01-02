"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteHistory, updateHistory } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { formatClock, formatDate, formatNumber } from "@/lib/format";
import type { HistoryRow } from "@/lib/types";

export function HistoryBoard({ rows }: { rows: HistoryRow[] }) {
  const [editing, setEditing] = useState<HistoryRow | null>(null);
  const orders = new Set(rows.map((row) => row.orderId)).size;
  const latest = rows[0]?.dispatchOn ?? rows[0]?.createdAt ?? "—";
  const loads = rows.length;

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
              columns: ["Order type", "Dispatch date", "Order status", "Loading time"],
              rows: rows.map((row) => [
                row.orderName,
                row.dispatchOn ?? "",
                row.status,
                row.loadingSeconds,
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
          { label: "Latest", value: typeof latest === "string" && latest.includes("-") ? formatDate(latest) : String(latest) },
          { label: "Loads", value: formatNumber(loads) },
        ]}
      />
      {rows.length === 0 ? (
        <div className="empty-card">No order history yet.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order type</th>
                <th>Dispatch date</th>
                <th>Order status</th>
                <th>Loading time</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const clock = formatClock(row.loadingSeconds);
                return (
                  <tr key={row.id}>
                    <td>{row.orderName}</td>
                    <td>{row.dispatchOn ? formatDate(row.dispatchOn) : "—"}</td>
                    <td>{row.status}</td>
                    <td>
                      {clock.hours}:{clock.minutes}:{clock.seconds}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link className="btn secondary" href={`/history/${row.id}`}>
                          View
                        </Link>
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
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
