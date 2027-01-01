"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { parsePackGrams, trimName } from "@/lib/format";
import type { OrderType } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

function asOrderType(value: FormDataEntryValue | null): OrderType {
  const text = String(value ?? "").trim();
  return text || "korean";
}

function asInt(value: FormDataEntryValue | null): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function asNum(value: FormDataEntryValue | null): number | null {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function saveOrderLine(formData: FormData) {
  const id = asInt(formData.get("id"));
  const orderType = asOrderType(formData.get("orderType"));
  const productName = trimName(String(formData.get("productName") ?? ""));
  const packSizeLabel = trimName(String(formData.get("packSizeLabel") ?? "")) || null;
  const packSizeG =
    asNum(formData.get("packSizeG")) ??
    parsePackGrams(trimName(String(formData.get("packSizeLabel") ?? "")) || null);
  const packsPerCarton = asInt(formData.get("packsPerCarton"));
  const cartons = asInt(formData.get("cartons"));
  const paidRs = asNum(formData.get("paidRs")) ?? 0;
  if (!productName) throw new Error("Product name is required");

  if (id > 0) {
    await sql(
      `update order_lines
       set product_name = $1, pack_size_label = $2, pack_size_g = $3, packs_per_carton = $4, cartons = $5, paid_rs = $6
       where id = $7`,
      [productName, packSizeLabel, packSizeG, packsPerCarton, cartons, paidRs, id],
    );
  } else {
    const next = await sql<{ next: number }>(
      `select coalesce(max(sort_order), 0) + 1 as next from order_lines where order_type = $1`,
      [orderType],
    );
    await sql(
      `insert into order_lines (order_type, product_name, pack_size_label, pack_size_g, packs_per_carton, cartons, paid_rs, sort_order)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        orderType,
        productName,
        packSizeLabel,
        packSizeG,
        packsPerCarton,
        cartons,
        paidRs,
        next[0]?.next ?? 1,
      ],
    );
  }
  refresh();
}

export async function deleteOrderLine(formData: FormData) {
  const id = asInt(formData.get("id"));
  if (id > 0) {
    await sql(`delete from order_lines where id = $1`, [id]);
  }
  refresh();
}

export async function saveProduction(formData: FormData) {
  const id = asInt(formData.get("id"));
  const producedOn = String(formData.get("producedOn") ?? "");
  const orderType = asOrderType(formData.get("orderType"));
  const productName = trimName(String(formData.get("productName") ?? ""));
  const packSizeG = asNum(formData.get("packSizeG"));
  const withLabel = asInt(formData.get("withLabel"));
  const withoutLabel = asInt(formData.get("withoutLabel"));
  const lineStatusRaw = trimName(String(formData.get("lineStatus") ?? "")).toLowerCase();
  const lineStatus = lineStatusRaw === "on" || lineStatusRaw === "off" ? lineStatusRaw : null;
  const rawMaterialsKg = asNum(formData.get("rawMaterialsKg"));
  if (!producedOn || !productName) throw new Error("Date and product are required");

  if (id > 0) {
    await sql(
      `update production_entries
       set produced_on = $1, order_type = $2, product_name = $3, pack_size_g = $4,
           with_label = $5, without_label = $6, line_status = $7, raw_materials_kg = $8
       where id = $9`,
      [
        producedOn,
        orderType,
        productName,
        packSizeG,
        withLabel,
        withoutLabel,
        lineStatus,
        rawMaterialsKg,
        id,
      ],
    );
  } else {
    await sql(
      `insert into production_entries
        (produced_on, order_type, product_name, pack_size_g, with_label, without_label, line_status, raw_materials_kg)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        producedOn,
        orderType,
        productName,
        packSizeG,
        withLabel,
        withoutLabel,
        lineStatus,
        rawMaterialsKg,
      ],
    );
  }
  refresh();
}

export async function deleteProduction(formData: FormData) {
  const id = asInt(formData.get("id"));
  if (id > 0) {
    await sql(`delete from production_entries where id = $1`, [id]);
  }
  refresh();
}

export async function saveLoad(formData: FormData) {
  const id = asInt(formData.get("id"));
  const loadedOn = String(formData.get("loadedOn") ?? "").trim() || null;
  const productName = trimName(String(formData.get("productName") ?? ""));
  const packSizeLabel = trimName(String(formData.get("packSizeLabel") ?? "")) || null;
  const packsPerCarton = asInt(formData.get("packsPerCarton"));
  const cartons = asInt(formData.get("cartons"));
  const orderId = asOrderType(formData.get("orderId"));
  const cartonSize = String(formData.get("cartonSize") ?? "Large") === "Small" ? "Small" : "Large";
  if (!productName) throw new Error("Product name is required");

  if (id > 0) {
    await sql(
      `update load_entries
       set loaded_on = $1, product_name = $2, pack_size_label = $3, packs_per_carton = $4, cartons = $5,
           order_id = $6, carton_size = $7
       where id = $8`,
      [loadedOn, productName, packSizeLabel, packsPerCarton, cartons, orderId, cartonSize, id],
    );
  } else {
    await sql(
      `insert into load_entries (loaded_on, product_name, pack_size_label, packs_per_carton, cartons, order_id, carton_size)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [loadedOn, productName, packSizeLabel, packsPerCarton, cartons, orderId, cartonSize],
    );
  }
  refresh();
}

export async function deleteLoad(formData: FormData) {
  const id = asInt(formData.get("id"));
  if (id > 0) {
    await sql(`delete from load_entries where id = $1`, [id]);
  }
  refresh();
}

export async function saveOrderSchedule(formData: FormData) {
  const orderType = asOrderType(formData.get("orderType"));
  const dispatchOn = String(formData.get("dispatchOn") ?? "").trim() || null;
  await sql(
    `insert into order_schedules (order_type, dispatch_on, cancelled)
     values ($1, $2, false)
     on conflict (order_type) do update set dispatch_on = excluded.dispatch_on`,
    [orderType, dispatchOn],
  );
  refresh();
}

export async function setOrderCancelled(formData: FormData) {
  const orderType = asOrderType(formData.get("orderType"));
  const cancelled = String(formData.get("cancelled") ?? "") === "true";
  await sql(
    `insert into order_schedules (order_type, cancelled)
     values ($1, $2)
     on conflict (order_type) do update set cancelled = excluded.cancelled`,
    [orderType, cancelled],
  );
  await sql(`update orders set status = $2 where id = $1`, [
    orderType,
    cancelled ? "cancelled" : "operating",
  ]);
  refresh();
}

export async function saveOrder(formData: FormData) {
  const id = trimName(String(formData.get("id") ?? ""));
  const name = trimName(String(formData.get("name") ?? ""));
  const code = trimName(String(formData.get("code") ?? "")).toUpperCase();
  const status = String(formData.get("status") ?? "operating");
  const dispatchOn = String(formData.get("dispatchOn") ?? "").trim() || null;
  if (!name || !code) throw new Error("Name and code are required");
  const safeStatus = ["planned", "operating", "completed", "cancelled"].includes(status)
    ? status
    : "operating";
  if (id) {
    await sql(
      `update orders set name = $2, code = $3, status = $4, dispatch_on = $5 where id = $1`,
      [id, name, code, safeStatus, dispatchOn],
    );
  } else {
    const newId = `${code.toLowerCase()}-${Date.now()}`;
    await sql(
      `insert into orders (id, name, code, status, dispatch_on) values ($1, $2, $3, $4, $5)`,
      [newId, name, code, safeStatus, dispatchOn],
    );
  }
  refresh();
}

export async function deleteOrder(formData: FormData) {
  const id = asOrderType(formData.get("id"));
  await sql(`delete from order_lines where order_type = $1`, [id]);
  await sql(`delete from orders where id = $1`, [id]);
  refresh();
}

export async function moveOrderLine(formData: FormData) {
  const id = asInt(formData.get("id"));
  const direction = String(formData.get("direction") ?? "");
  const rows = await sql<{ id: number; sort_order: number; order_type: string }>(
    `select id, sort_order, order_type from order_lines where id = $1`,
    [id],
  );
  const current = rows[0];
  if (!current) return;
  const neighbor = await sql<{ id: number; sort_order: number }>(
    direction === "up"
      ? `select id, sort_order from order_lines where order_type = $1 and (sort_order < $2 or (sort_order = $2 and id < $3)) order by sort_order desc, id desc limit 1`
      : `select id, sort_order from order_lines where order_type = $1 and (sort_order > $2 or (sort_order = $2 and id > $3)) order by sort_order, id limit 1`,
    [current.order_type, current.sort_order, current.id],
  );
  if (!neighbor[0]) return;
  await sql(`update order_lines set sort_order = $2 where id = $1`, [current.id, neighbor[0].sort_order]);
  await sql(`update order_lines set sort_order = $2 where id = $1`, [neighbor[0].id, current.sort_order]);
  refresh();
}

export async function savePaid(formData: FormData) {
  const id = asInt(formData.get("id"));
  const paidRs = asNum(formData.get("paidRs")) ?? 0;
  if (id > 0) await sql(`update order_lines set paid_rs = $2 where id = $1`, [id, paidRs]);
  refresh();
}

export async function savePurchase(formData: FormData) {
  const id = asInt(formData.get("id"));
  const purchasedOn = String(formData.get("purchasedOn") ?? "");
  const orderId = String(formData.get("orderId") ?? "").trim() || null;
  const productName = trimName(String(formData.get("productName") ?? "")) || null;
  const material = trimName(String(formData.get("material") ?? ""));
  const quantity = asNum(formData.get("quantity")) ?? 0;
  const unit = trimName(String(formData.get("unit") ?? "")) || null;
  const unitCost = asNum(formData.get("unitCost")) ?? 0;
  const transport = asNum(formData.get("transport")) ?? 0;
  const paymentStatus = String(formData.get("paymentStatus") ?? "Cash");
  const supplier = trimName(String(formData.get("supplier") ?? "")) || null;
  const reference = trimName(String(formData.get("reference") ?? "")) || null;
  const notes = trimName(String(formData.get("notes") ?? "")) || null;
  if (!purchasedOn || !material) throw new Error("Date and material are required");
  const values = [
    purchasedOn,
    orderId,
    productName,
    material,
    quantity,
    unit,
    unitCost,
    transport,
    paymentStatus,
    supplier,
    reference,
    notes,
  ];
  if (id > 0) {
    await sql(
      `update purchases set purchased_on=$1, order_id=$2, product_name=$3, material=$4, quantity=$5, unit=$6,
       unit_cost=$7, transport=$8, payment_status=$9, supplier=$10, reference=$11, notes=$12 where id=$13`,
      [...values, id],
    );
  } else {
    await sql(
      `insert into purchases (purchased_on, order_id, product_name, material, quantity, unit, unit_cost, transport, payment_status, supplier, reference, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      values,
    );
  }
  refresh();
}

export async function deletePurchase(formData: FormData) {
  const id = asInt(formData.get("id"));
  if (id > 0) await sql(`delete from purchases where id = $1`, [id]);
  refresh();
}

export async function setDispatchClock(formData: FormData) {
  const orderId = asOrderType(formData.get("orderId"));
  const action = String(formData.get("action") ?? "");
  const current = await sql<{ running: boolean; started_at: string | null; elapsed_seconds: number }>(
    `select running, started_at, elapsed_seconds from dispatch_sessions where order_id = $1`,
    [orderId],
  );
  const row = current[0] ?? { running: false, started_at: null, elapsed_seconds: 0 };
  if (action === "reset") {
    await sql(
      `insert into dispatch_sessions (order_id, running, started_at, elapsed_seconds)
       values ($1, false, null, 0)
       on conflict (order_id) do update set running = false, started_at = null, elapsed_seconds = 0`,
      [orderId],
    );
  } else if (action === "start") {
    await sql(
      `insert into dispatch_sessions (order_id, running, started_at, elapsed_seconds)
       values ($1, true, now(), $2)
       on conflict (order_id) do update set running = true, started_at = now()`,
      [orderId, row.elapsed_seconds],
    );
  } else if (action === "stop") {
    const started = row.started_at ? new Date(row.started_at).getTime() : Date.now();
    const extra = row.running ? Math.max(0, Math.floor((Date.now() - started) / 1000)) : 0;
    await sql(
      `insert into dispatch_sessions (order_id, running, started_at, elapsed_seconds)
       values ($1, false, null, $2)
       on conflict (order_id) do update set running = false, started_at = null, elapsed_seconds = $2`,
      [orderId, row.elapsed_seconds + extra],
    );
  }
  refresh();
}

export async function confirmOrderDispatch(formData: FormData) {
  const orderId = asOrderType(formData.get("orderId"));
  const dispatchOn = String(formData.get("dispatchOn") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "completed");
  const snapshot = String(formData.get("snapshot") ?? "{}");
  const loadingSeconds = asInt(formData.get("loadingSeconds"));
  const order = await sql<{ name: string }>(`select name from orders where id = $1`, [orderId]);
  const production = await sql(
    `select id, produced_on, product_name, pack_size_g, with_label, without_label, raw_materials_kg
     from production_entries where order_type = $1 order by produced_on, id`,
    [orderId],
  );
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(snapshot) as Record<string, unknown>;
  } catch {
    parsed = {};
  }
  const fullSnapshot = JSON.stringify({
    ...parsed,
    production,
    rawMaterials: production,
    wastage: production,
  });
  await sql(`update orders set dispatch_on = $2, status = $3 where id = $1`, [
    orderId,
    dispatchOn,
    status,
  ]);
  await sql(
    `insert into order_history (order_id, order_name, dispatch_on, status, loading_seconds, snapshot)
     values ($1, $2, $3, $4, $5, $6::jsonb)`,
    [orderId, order[0]?.name ?? orderId, dispatchOn, status, loadingSeconds, fullSnapshot],
  );
  refresh();
}

export async function deleteHistory(formData: FormData) {
  const id = asInt(formData.get("id"));
  if (id > 0) await sql(`delete from order_history where id = $1`, [id]);
  refresh();
}

export async function updateHistory(formData: FormData) {
  const id = asInt(formData.get("id"));
  const dispatchOn = String(formData.get("dispatchOn") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "completed");
  if (id > 0) {
    await sql(`update order_history set dispatch_on = $2, status = $3 where id = $1`, [
      id,
      dispatchOn,
      status,
    ]);
  }
  refresh();
}
