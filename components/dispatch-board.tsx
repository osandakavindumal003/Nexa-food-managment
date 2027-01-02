"use client";

import { useEffect, useState } from "react";
import { confirmOrderDispatch, deleteLoad, saveLoad, setDispatchClock } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { formatClock, formatNumber, formatPct } from "@/lib/format";
import type { LoadEntry, OrderLine, OrderRecord } from "@/lib/types";

const COLORS = ["#1f6b45", "#1b4f86", "#b7791f", "#7c3aed", "#be123c", "#0f766e", "#c2410c"];

export function DispatchBoard({
  orders,
  lines,
  loads,
  sessions,
}: {
  orders: OrderRecord[];
  lines: OrderLine[];
  loads: LoadEntry[];
  sessions: Record<string, { running: boolean; startedAt: string | null; elapsedSeconds: number }>;
}) {
  const [orderId, setOrderId] = useState(orders[0]?.id ?? "");
  const [productName, setProductName] = useState("");
  const [packs, setPacks] = useState(0);
  const [cartons, setCartons] = useState(0);
  const [editing, setEditing] = useState<LoadEntry | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(0);
  const order = orders.find((item) => item.id === orderId);
  const orderLines = lines.filter((line) => line.orderType === orderId);
  const orderLoads = loads.filter((load) => (load.orderId ?? "") === orderId);
  const selected = orderLines.find((line) => line.productName === productName);
  const session = sessions[orderId] ?? { running: false, startedAt: null, elapsedSeconds: 0 };

  useEffect(() => {
    if (!session.running) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session.running]);

  const elapsed =
    session.elapsedSeconds +
    (session.running && session.startedAt
      ? Math.max(0, Math.floor((now - new Date(session.startedAt).getTime()) / 1000))
      : 0);
  const clock = formatClock(elapsed);

  const rows = orderLines.map((line) => {
    const matching = orderLoads.filter(
      (load) => load.productName === line.productName && (load.packSizeLabel ?? "") === (line.packSizeLabel ?? ""),
    );
    const cartonsLoaded = matching.reduce((sum, load) => sum + load.cartons, 0);
    const loadPacks = matching.reduce((sum, load) => sum + load.loadPacks, 0);
    return { line, cartonsLoaded, loadPacks };
  });

  const moq = orderLines.reduce((sum, line) => sum + line.moq, 0);
  const loaded = orderLoads.reduce((sum, load) => sum + load.loadPacks, 0);
  const capacity = orderLines.reduce((sum, line) => sum + line.cartons, 0);
  const small = orderLoads.filter((load) => load.cartonSize === "Small").reduce((sum, load) => sum + load.cartons, 0);
  const large = orderLoads.filter((load) => load.cartonSize !== "Small").reduce((sum, load) => sum + load.cartons, 0);
  const filled: { name: string; color: string }[] = [];
  orderLoads.forEach((load, index) => {
    for (let i = 0; i < load.cartons; i += 1) {
      filled.push({ name: load.productName, color: COLORS[index % COLORS.length] });
    }
  });
  const cells = Array.from(
    { length: Math.max(capacity, filled.length, 1) },
    (_, index) => filled[index] ?? null,
  );

  const loadPacks = packs * cartons;
  const packetKg = selected?.packSizeG == null ? null : (loadPacks * selected.packSizeG) / 1000;

  const snapshot = JSON.stringify({
    products: orderLines,
    dispatch: rows,
    loads: orderLoads,
    fill: { loaded, capacity, small, large },
  });

  return (
    <>
      <Metrics
        items={[
          { label: "Orders", value: formatNumber(orders.length) },
          { label: "MOQ", value: formatNumber(moq) },
          { label: "Loaded", value: formatNumber(loaded) },
          { label: "Complete", value: formatPct(moq ? loaded / moq : 0) },
        ]}
      />
      <div className="order-pills">
        {orders.map((item) => (
          <button
            key={item.id}
            type="button"
            className={orderId === item.id ? "active" : undefined}
            onClick={() => {
              setOrderId(item.id);
              setProductName("");
            }}
          >
            {item.name} ({item.code})
          </button>
        ))}
      </div>
      <form action={saveLoad} className="card">
        <h2>Add load lot</h2>
        <input type="hidden" name="orderId" value={orderId} />
        <input type="hidden" name="packSizeLabel" value={selected?.packSizeLabel ?? ""} />
        {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
        <div className="form-grid">
          <div className="field">
            <label>Product</label>
            <select
              name="productName"
              value={productName}
              onChange={(event) => {
                setProductName(event.target.value);
                const next = orderLines.find((line) => line.productName === event.target.value);
                setPacks(next?.packsPerCarton ?? 0);
              }}
            >
              <option value="">Select product</option>
              {orderLines.map((line) => (
                <option key={line.id} value={line.productName}>
                  {line.productName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Pack size</label>
            <input readOnly value={selected?.packSizeLabel ?? ""} />
          </div>
          <div className="field">
            <label>Carton size</label>
            <select name="cartonSize" defaultValue={editing?.cartonSize ?? "Large"}>
              <option>Large</option>
              <option>Small</option>
            </select>
          </div>
          <div className="field">
            <label>Packs/ per cartons</label>
            <input
              name="packsPerCarton"
              type="number"
              value={packs}
              onChange={(event) => setPacks(Number(event.target.value) || 0)}
            />
          </div>
          <div className="field">
            <label>Cartons load</label>
            <input
              name="cartons"
              type="number"
              value={cartons}
              onChange={(event) => setCartons(Number(event.target.value) || 0)}
            />
          </div>
        </div>
        {packs > 0 && cartons > 0 ? (
          <p className="muted">
            Load packs {formatNumber(loadPacks)}
            {packetKg == null ? "" : ` · load packet kg ${packetKg.toFixed(2)}`}
            {` · carton size ${editing?.cartonSize ?? "Large"}`}
          </p>
        ) : null}
        <button className="btn" type="submit">
          Add load
        </button>
      </form>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="complete-row">
          <div>
            <h2>Container fill</h2>
            <p className="muted">
              {order?.name} ({order?.code}) · {capacity} cartons · small {small} · large {large}
            </p>
          </div>
          <strong>{formatPct(capacity ? (small + large) / capacity : 0)}</strong>
        </div>
        <div className="fill-bar">
          <span style={{ width: `${Math.min(100, capacity ? ((small + large) / capacity) * 100 : 0)}%` }} />
        </div>
        <div className="row-actions" style={{ margin: "12px 0" }}>
          <form action={setDispatchClock}>
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="action" value={session.running ? "stop" : "start"} />
            <button className="btn" type="submit">
              {session.running ? "Stop" : "Start"}
            </button>
          </form>
          <form action={setDispatchClock}>
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="action" value="reset" />
            <button className="btn secondary" type="submit">
              Reset
            </button>
          </form>
        </div>
        <div className="container-layout">
          <div>
            <p>Load {formatNumber(loaded)}</p>
            <p>Loading small {small}</p>
            <p>Large carton count {large}</p>
            <p>Without load {formatNumber(Math.max(moq - loaded, 0))}</p>
            <p>Total {formatNumber(moq)}</p>
          </div>
          <div className="container-grid">
            {cells.map((cell, index) => (
              <div
                key={index}
                className="container-cell"
                title={cell?.name ?? "Empty"}
                style={cell ? { background: cell.color } : undefined}
              />
            ))}
          </div>
          <div>
            <p className="muted">Load start time</p>
            <p className="clock">
              {clock.hours}:{clock.minutes}:{clock.seconds}
            </p>
          </div>
        </div>
      </section>

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Pack</th>
              <th>Carton size</th>
              <th className="num">Packs/ctn</th>
              <th className="num">Cartons</th>
              <th className="num">MOQ</th>
              <th className="num">Produced</th>
              <th className="num">Ctn load</th>
              <th className="num">Load</th>
              <th className="num">Ctn w/o</th>
              <th className="num">W/o load</th>
              <th className="num">%</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ line, cartonsLoaded, loadPacks: lineLoad }) => (
              <tr key={line.id}>
                <td>{line.sku}</td>
                <td>{line.productName}</td>
                <td>{line.packSizeLabel ?? "—"}</td>
                <td>{orderLoads.find((load) => load.productName === line.productName)?.cartonSize ?? "—"}</td>
                <td className="num">{formatNumber(line.packsPerCarton)}</td>
                <td className="num">{formatNumber(line.cartons)}</td>
                <td className="num">{formatNumber(line.moq)}</td>
                <td className="num">{formatNumber(line.production)}</td>
                <td className="num">{formatNumber(cartonsLoaded)}</td>
                <td className="num">{formatNumber(lineLoad)}</td>
                <td className="num">{formatNumber(line.cartons - cartonsLoaded)}</td>
                <td className={`num${line.moq - lineLoad < 0 ? " neg" : ""}`}>{formatNumber(line.moq - lineLoad)}</td>
                <td className="num">{formatPct(line.moq ? lineLoad / line.moq : 0)}</td>
                <td>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => {
                      setProductName(line.productName);
                      setPacks(line.packsPerCarton);
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <h2>Load</h2>
        {orderLoads.length === 0 ? (
          <p className="empty-note">No load lots yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Pack size</th>
                  <th>Carton size</th>
                  <th className="num">Packs/ per cartons</th>
                  <th className="num">Cartons load</th>
                  <th className="num">Load</th>
                  <th className="num">Load packet kg</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orderLoads.map((load) => {
                  const line = orderLines.find((item) => item.productName === load.productName);
                  const kg = line?.packSizeG == null ? null : (load.loadPacks * line.packSizeG) / 1000;
                  return (
                    <tr key={load.id}>
                      <td>{load.productName}</td>
                      <td>{load.packSizeLabel ?? "—"}</td>
                      <td>{load.cartonSize ?? "Large"}</td>
                      <td className="num">{formatNumber(load.packsPerCarton)}</td>
                      <td className="num">{formatNumber(load.cartons)}</td>
                      <td className="num">{formatNumber(load.loadPacks)}</td>
                      <td className="num">{kg == null ? "N/A" : kg.toFixed(2)}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="btn secondary"
                            type="button"
                            onClick={() => {
                              setEditing(load);
                              setProductName(load.productName);
                              setPacks(load.packsPerCarton);
                              setCartons(load.cartons);
                            }}
                          >
                            Edit
                          </button>
                          <ConfirmForm
                            action={deleteLoad}
                            label="Delete"
                            className="btn danger"
                            message="Delete this load lot?"
                            hidden={{ id: load.id }}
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
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h2>Order dispatch</h2>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            setConfirm(true);
          }}
        >
          <div className="field">
            <label>Order dispatch date</label>
            <input id="dispatchOn" name="dispatchOn" type="date" defaultValue={order?.dispatchOn ?? ""} />
          </div>
          <div className="field">
            <label>Order status</label>
            <select id="dispatchStatus" name="status" defaultValue="completed">
              <option value="operating">Operating</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <button className="btn" type="submit">
            Order Dispatch
          </button>
        </form>
        <p className="muted">Load start time</p>
        <p className="clock">
          {clock.hours}:{clock.minutes}:{clock.seconds}
        </p>
      </section>
      {confirm ? (
        <Modal title="Confirm order dispatch" onClose={() => setConfirm(false)}>
          <form action={confirmOrderDispatch}>
            <input type="hidden" name="orderId" value={orderId} />
            <input
              type="hidden"
              name="dispatchOn"
              value={(document.getElementById("dispatchOn") as HTMLInputElement | null)?.value ?? ""}
            />
            <input
              type="hidden"
              name="status"
              value={(document.getElementById("dispatchStatus") as HTMLSelectElement | null)?.value ?? "completed"}
            />
            <input type="hidden" name="snapshot" value={snapshot} />
            <input type="hidden" name="loadingSeconds" value={elapsed} />
            <p>Save this dispatch snapshot for {order?.name}?</p>
            <button className="btn" type="submit">
              Confirm
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
