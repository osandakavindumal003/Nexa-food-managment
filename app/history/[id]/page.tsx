import Link from "next/link";
import { formatNumber, formatPct } from "@/lib/format";
import { getHistorySnapshot } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Snapshot = {
  products?: { id: number; productName: string; moq: number; production: number }[];
  dispatch?: { line: { productName: string; moq: number }; loadPacks: number; cartonsLoaded: number }[];
  loads?: { productName: string; loadPacks: number; cartons: number }[];
  production?: Record<string, unknown>[];
  rawMaterials?: Record<string, unknown>[];
  wastage?: Record<string, unknown>[];
  fill?: { loaded: number; capacity: number };
};

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const snapshot = (await getHistorySnapshot(Number(id))) as Snapshot | null;
  if (!snapshot) {
    return (
      <>
        <h1>Snapshot not found</h1>
        <Link className="back-link" href="/history">
          ← Order History
        </Link>
      </>
    );
  }
  const loaded = snapshot.fill?.loaded ?? 0;
  const capacity = snapshot.fill?.capacity ?? 0;
  const cartonsLoaded = snapshot.loads?.reduce((sum, row) => sum + row.cartons, 0) ?? 0;
  return (
    <>
      <Link className="back-link" href="/history">
        ← Order History
      </Link>
      <h1>Dispatch snapshot</h1>
      <section className="grid-stats">
        <article className="card">
          <div className="stat-label">Load packs</div>
          <div className="stat-value">{formatNumber(loaded)}</div>
        </article>
        <article className="card">
          <div className="stat-label">Cartons left</div>
          <div className="stat-value">{formatNumber(Math.max(capacity - cartonsLoaded, 0))}</div>
        </article>
        <article className="card">
          <div className="stat-label">Packs left</div>
          <div className="stat-value">
            {formatNumber(
              Math.max((snapshot.products?.reduce((sum, row) => sum + row.moq, 0) ?? 0) - loaded, 0),
            )}
          </div>
        </article>
        <article className="card">
          <div className="stat-label">Fill</div>
          <div className="stat-value">{formatPct(capacity ? cartonsLoaded / capacity : 0)}</div>
        </article>
      </section>
      <p>Load lots {snapshot.loads?.length ?? 0}</p>
      <SnapshotTable title="Products" rows={snapshot.products ?? []} keys={["id", "productName", "moq", "production"]} />
      <SnapshotTable
        title="Dispatch lines"
        rows={(snapshot.dispatch ?? []).map((row) => ({
          product: row.line.productName,
          load: row.loadPacks,
          cartons: row.cartonsLoaded,
        }))}
        keys={["product", "load", "cartons"]}
      />
      <SnapshotTable title="Load lots" rows={snapshot.loads ?? []} keys={["productName", "cartons", "loadPacks"]} />
      <SnapshotTable
        title="Production entries"
        rows={snapshot.production ?? []}
        keys={["produced_on", "product_name", "with_label", "without_label"]}
      />
      <SnapshotTable
        title="Raw materials"
        rows={snapshot.rawMaterials ?? []}
        keys={["product_name", "raw_materials_kg"]}
      />
      <SnapshotTable
        title="Wastage"
        rows={snapshot.wastage ?? []}
        keys={["product_name", "raw_materials_kg", "with_label", "without_label"]}
      />
    </>
  );
}

function SnapshotTable({
  title,
  rows,
  keys,
}: {
  title: string;
  rows: Record<string, unknown>[];
  keys: string[];
}) {
  return (
    <section style={{ marginTop: 16 }}>
      <h2>{title}</h2>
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
                <td colSpan={keys.length}>No rows in this snapshot.</td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index}>
                  {keys.map((key) => (
                    <td key={key}>{String(row[key] ?? "—")}</td>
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
