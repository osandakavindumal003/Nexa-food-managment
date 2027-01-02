import { sql } from "@/lib/db";
import {
  dateOnly,
  moq,
  num,
  pct,
  productionKg,
  trimName,
} from "@/lib/format";
import type {
  DailyReportRow,
  DashboardStats,
  DispatchRow,
  LoadEntry,
  OrderLine,
  OrderSchedule,
  OrderType,
  ProductionEntry,
} from "@/lib/types";

type OrderRow = {
  id: number;
  order_type: OrderType;
  product_name: string;
  pack_size_label: string | null;
  pack_size_g: string | number | null;
  packs_per_carton: number;
  cartons: number;
  carton_size: string | null;
  paid_rs: string | number;
  sort_order: number;
};

type ProductionRow = {
  id: number;
  produced_on: string | Date;
  order_type: OrderType;
  product_name: string;
  pack_size_g: string | number | null;
  with_label: number;
  without_label: number;
  line_status: string | null;
  raw_materials_kg: string | number | null;
};

type LoadRow = {
  id: number;
  loaded_on: string | Date | null;
  product_name: string;
  pack_size_label: string | null;
  packs_per_carton: number;
  cartons: number;
  order_id: string | null;
  carton_size: string | null;
};

function samePack(a: number | null, b: number | null): boolean {
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  return Number(a) === Number(b);
}

function producedFor(
  entries: ProductionEntry[],
  orderType: string,
  productName: string,
  packSizeG: number | null,
): number {
  return entries
    .filter(
      (entry) =>
        entry.orderType === orderType &&
        trimName(entry.productName) === trimName(productName) &&
        samePack(entry.packSizeG, packSizeG),
    )
    .reduce((sum, entry) => sum + entry.totalCount, 0);
}

function mapProduction(row: ProductionRow): ProductionEntry {
  const packSizeG = row.pack_size_g == null ? null : num(row.pack_size_g);
  const withLabel = num(row.with_label);
  const withoutLabel = num(row.without_label);
  const totalCount = withLabel + withoutLabel;
  const kg = productionKg(packSizeG, totalCount);
  const raw = row.raw_materials_kg == null ? null : num(row.raw_materials_kg);
  return {
    id: row.id,
    producedOn: dateOnly(row.produced_on),
    orderType: row.order_type,
    productName: row.product_name,
    packSizeG,
    withLabel,
    withoutLabel,
    totalCount,
    lineStatus: row.line_status,
    rawMaterialsKg: raw,
    productionKg: kg,
    wastageKg: raw == null || kg == null ? null : raw - kg,
  };
}

function mapLoad(row: LoadRow): LoadEntry {
  const packsPerCarton = num(row.packs_per_carton);
  const cartons = num(row.cartons);
  return {
    id: row.id,
    loadedOn: row.loaded_on ? dateOnly(row.loaded_on) : null,
    productName: row.product_name,
    packSizeLabel: row.pack_size_label,
    packsPerCarton,
    cartons,
    loadPacks: packsPerCarton * cartons,
    orderId: row.order_id,
    cartonSize: row.carton_size,
  };
}

export async function getProductionEntries(): Promise<ProductionEntry[]> {
  const rows = await sql<ProductionRow>(
    `select id, produced_on, order_type, product_name, pack_size_g, with_label, without_label, line_status, raw_materials_kg
     from production_entries
     order by produced_on desc, id desc`,
  );
  return rows.map(mapProduction);
}

export async function getLoadEntries(): Promise<LoadEntry[]> {
  const rows = await sql<LoadRow>(
    `select id, loaded_on, product_name, pack_size_label, packs_per_carton, cartons, order_id, carton_size
     from load_entries
     order by id desc`,
  );
  return rows.map(mapLoad);
}

export async function getOrderLines(orderType?: OrderType): Promise<OrderLine[]> {
  const rows = orderType
    ? await sql<OrderRow>(
        `select id, order_type, product_name, pack_size_label, pack_size_g, packs_per_carton, cartons, carton_size, paid_rs, sort_order
         from order_lines where order_type = $1
         order by sort_order, id`,
        [orderType],
      )
    : await sql<OrderRow>(
        `select id, order_type, product_name, pack_size_label, pack_size_g, packs_per_carton, cartons, carton_size, paid_rs, sort_order
         from order_lines
         order by order_type, sort_order, id`,
      );
  const [production, orders] = await Promise.all([getProductionEntries(), getOrders()]);
  const codeById = new Map(orders.map((order) => [order.id, order.code]));
  return rows.map((row) => {
    const packsPerCarton = num(row.packs_per_carton);
    const cartons = num(row.cartons);
    const quantity = moq(cartons, packsPerCarton);
    const packSizeG = row.pack_size_g == null ? null : num(row.pack_size_g);
    const produced = producedFor(production, row.order_type, row.product_name, packSizeG);
    const sortOrder = num(row.sort_order);
    return {
      id: row.id,
      sku: `${codeById.get(row.order_type) ?? ""}-${String(sortOrder).padStart(3, "0")}`,
      orderType: row.order_type,
      productName: row.product_name,
      packSizeLabel: row.pack_size_label,
      packSizeG,
      packsPerCarton,
      cartons,
      cartonSize: row.carton_size === "Small" ? "Small" : "Large",
      paidRs: num(row.paid_rs),
      sortOrder: num(row.sort_order),
      moq: quantity,
      production: produced,
      remaining: quantity - produced,
      percentage: pct(produced, quantity),
    };
  });
}

export async function getDispatchRows(orderId = "dabulla"): Promise<DispatchRow[]> {
  const orders = await getOrderLines(orderId);
  const loads = (await getLoadEntries()).filter((load) => (load.orderId ?? "dabulla") === orderId);
  return orders.map((order) => {
    const matching = loads.filter(
      (load) =>
        trimName(load.productName) === trimName(order.productName) &&
        (load.packSizeLabel ?? "") === (order.packSizeLabel ?? ""),
    );
    const cartonsLoaded = matching.reduce((sum, load) => sum + load.cartons, 0);
    const loadPacks = matching.reduce((sum, load) => sum + load.loadPacks, 0);
    return {
      productName: order.productName,
      packSizeLabel: order.packSizeLabel,
      packsPerCarton: order.packsPerCarton,
      cartons: order.cartons,
      moq: order.moq,
      cartonsLoaded,
      loadPacks,
      cartonsRemaining: order.cartons - cartonsLoaded,
      packsRemaining: order.moq - loadPacks,
      percentage: pct(loadPacks, order.moq),
    };
  });
}

export async function getDailyReport(): Promise<{
  products: string[];
  rows: DailyReportRow[];
}> {
  const orders = await getOrderLines();
  const production = await getProductionEntries();
  const products = orders.map((order) => order.productName);
  const dates = [...new Set(production.map((entry) => entry.producedOn))].sort();
  const rows = dates.map((date) => {
    const dayEntries = production.filter((entry) => entry.producedOn === date);
    const counts: Record<string, number> = {};
    for (const product of products) {
      const total = dayEntries
        .filter((entry) => trimName(entry.productName) === trimName(product))
        .reduce((sum, entry) => sum + entry.totalCount, 0);
      if (total > 0) counts[product] = total;
    }
    return {
      date,
      counts,
      total: Object.values(counts).reduce((sum, value) => sum + value, 0),
      lineOn: dayEntries.some((entry) => (entry.lineStatus ?? "").toLowerCase() === "on"),
    };
  });
  return { products, rows };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [orders, production, loads] = await Promise.all([
    getOrderLines(),
    getProductionEntries(),
    getLoadEntries(),
  ]);
  const korean = orders.filter((row) => row.orderType === "korean");
  const dabulla = orders.filter((row) => row.orderType === "dabulla");
  const koreanMoq = korean.reduce((sum, row) => sum + row.moq, 0);
  const koreanProduction = korean.reduce((sum, row) => sum + row.production, 0);
  const dabullaMoq = dabulla.reduce((sum, row) => sum + row.moq, 0);
  const dabullaProduction = dabulla.reduce((sum, row) => sum + row.production, 0);
  const totalMoq = orders.reduce((sum, row) => sum + row.moq, 0);
  const totalProduction = orders.reduce((sum, row) => sum + row.production, 0);
  const loadPacks = loads.reduce((sum, row) => sum + row.loadPacks, 0);
  return {
    koreanMoq,
    koreanProduction,
    dabullaMoq,
    dabullaProduction,
    totalMoq,
    totalProduction,
    remaining: totalMoq - totalProduction,
    percentage: pct(totalProduction, totalMoq),
    paidRs: orders.reduce((sum, row) => sum + row.paidRs, 0),
    withLabel: production.reduce((sum, row) => sum + row.withLabel, 0),
    withoutLabel: production.reduce((sum, row) => sum + row.withoutLabel, 0),
    rawMaterialsKg: production.reduce((sum, row) => sum + (row.rawMaterialsKg ?? 0), 0),
    productionKg: production.reduce((sum, row) => sum + (row.productionKg ?? 0), 0),
    wastageKg: production.reduce((sum, row) => sum + (row.wastageKg ?? 0), 0),
    loadPacks,
    dispatchPct: pct(loadPacks, dabullaMoq),
    productsBehind: orders.filter((row) => row.remaining > 0).length,
    productsComplete: orders.filter((row) => row.remaining <= 0).length,
  };
}

export async function getRawMaterialRows() {
  const production = await getProductionEntries();
  const byProduct = new Map<
    string,
    { productName: string; rawKg: number; finishedKg: number; wastageKg: number; batches: number }
  >();
  for (const entry of production) {
    const current = byProduct.get(entry.productName) ?? {
      productName: entry.productName,
      rawKg: 0,
      finishedKg: 0,
      wastageKg: 0,
      batches: 0,
    };
    current.rawKg += entry.rawMaterialsKg ?? 0;
    current.finishedKg += entry.productionKg ?? 0;
    current.wastageKg += entry.wastageKg ?? 0;
    current.batches += 1;
    byProduct.set(entry.productName, current);
  }
  return [...byProduct.values()].sort((a, b) => b.rawKg - a.rawKg || a.productName.localeCompare(b.productName));
}

export async function getBuyMaterialRows() {
  const orders = await getOrderLines();
  return orders
    .filter((order) => order.remaining > 0)
    .map((order) => ({
      productName: order.productName,
      orderType: order.orderType,
      packSizeLabel: order.packSizeLabel,
      remainingPacks: order.remaining,
      estimatedKg:
        order.packSizeG == null ? null : (Math.max(order.remaining, 0) * order.packSizeG) / 1000,
    }))
    .sort((a, b) => (b.estimatedKg ?? 0) - (a.estimatedKg ?? 0));
}

export async function getFinishedGoodsRows() {
  const [orders, loads] = await Promise.all([getOrderLines(), getLoadEntries()]);
  return orders.map((order) => {
    const loaded = loads
      .filter(
        (load) =>
          trimName(load.productName) === trimName(order.productName) &&
          (load.packSizeLabel ?? "") === (order.packSizeLabel ?? ""),
      )
      .reduce((sum, load) => sum + load.loadPacks, 0);
    return {
      productName: order.productName,
      orderType: order.orderType,
      packSizeLabel: order.packSizeLabel,
      produced: order.production,
      loaded: order.orderType === "dabulla" ? loaded : 0,
      onHand: order.production - (order.orderType === "dabulla" ? loaded : 0),
    };
  });
}

export async function getOrders(): Promise<import("@/lib/types").OrderRecord[]> {
  const rows = await sql<{
    id: string;
    name: string;
    code: string;
    status: string;
    dispatch_on: string | Date | null;
  }>(
    `select id, name, code, status, dispatch_on from orders
     order by case when id = 'korean' then 0 when id = 'dabulla' then 1 else 2 end, name`,
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    code: row.code,
    status: (["planned", "operating", "completed", "cancelled"].includes(row.status)
      ? row.status
      : "operating") as import("@/lib/types").OrderStatus,
    dispatchOn: row.dispatch_on ? dateOnly(row.dispatch_on) : null,
  }));
}

export async function getOrder(id: string) {
  const orders = await getOrders();
  return orders.find((order) => order.id === id) ?? null;
}

export async function getPurchases(): Promise<import("@/lib/types").Purchase[]> {
  const rows = await sql<{
    id: number;
    purchased_on: string | Date;
    order_id: string | null;
    product_name: string | null;
    material: string;
    quantity: string | number;
    unit: string | null;
    unit_cost: string | number;
    transport: string | number;
    payment_status: string;
    supplier: string | null;
    reference: string | null;
    notes: string | null;
  }>(`select * from purchases order by purchased_on desc, id desc`);
  return rows.map((row) => {
    const quantity = num(row.quantity);
    const unitCost = num(row.unit_cost);
    const transport = num(row.transport);
    return {
      id: row.id,
      purchasedOn: dateOnly(row.purchased_on),
      orderId: row.order_id,
      productName: row.product_name,
      material: row.material,
      quantity,
      unit: row.unit,
      unitCost,
      transport,
      paymentStatus: row.payment_status,
      supplier: row.supplier,
      reference: row.reference,
      notes: row.notes,
      totalCost: quantity * unitCost + transport,
    };
  });
}

export async function getHistory(): Promise<import("@/lib/types").HistoryRow[]> {
  const rows = await sql<{
    id: number;
    order_id: string;
    order_name: string;
    dispatch_on: string | Date | null;
    status: string;
    loading_seconds: number;
    created_at: string | Date;
    snapshot: unknown;
  }>(
    `select id, order_id, order_name, dispatch_on, status, loading_seconds, created_at, snapshot
     from order_history
     order by id desc`,
  );
  return rows.map((row) => ({
    id: row.id,
    orderId: row.order_id,
    orderName: row.order_name,
    dispatchOn: row.dispatch_on ? dateOnly(row.dispatch_on) : null,
    status: row.status,
    loadingSeconds: num(row.loading_seconds),
    createdAt: String(row.created_at),
    snapshot: row.snapshot,
  }));
}

export async function getHistorySnapshot(id: number) {
  const rows = await sql<{ snapshot: unknown }>(
    `select snapshot from order_history where id = $1`,
    [id],
  );
  return rows[0]?.snapshot ?? null;
}

export async function getDispatchSession(orderId: string) {
  const rows = await sql<{
    running: boolean;
    started_at: string | Date | null;
    elapsed_seconds: number;
  }>(
    `select running, started_at, elapsed_seconds from dispatch_sessions where order_id = $1`,
    [orderId],
  );
  return rows[0] ?? { running: false, started_at: null, elapsed_seconds: 0 };
}

export async function getOrderSchedules(): Promise<OrderSchedule[]> {
  const rows = await sql<{
    order_type: OrderType;
    dispatch_on: string | Date | null;
    cancelled: boolean;
  }>(
    `select order_type, dispatch_on, cancelled
     from order_schedules
     order by order_type`,
  );
  return rows.map((row) => ({
    orderType: row.order_type,
    dispatchOn: row.dispatch_on ? dateOnly(row.dispatch_on) : null,
    cancelled: Boolean(row.cancelled),
  }));
}

export async function getPacksByDay(): Promise<{ date: string; packs: number }[]> {
  const production = await getProductionEntries();
  const totals = new Map<string, number>();
  for (const entry of production) {
    totals.set(entry.producedOn, (totals.get(entry.producedOn) ?? 0) + entry.totalCount);
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, packs]) => ({ date, packs }));
}

export async function getProductOptions(): Promise<
  { orderType: OrderType; productName: string; packSizeG: number | null; packSizeLabel: string | null; packsPerCarton: number }[]
> {
  const orders = await getOrderLines();
  return orders.map((order) => ({
    orderType: order.orderType,
    productName: order.productName,
    packSizeG: order.packSizeG,
    packSizeLabel: order.packSizeLabel,
    packsPerCarton: order.packsPerCarton,
  }));
}
