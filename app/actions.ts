"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { trimName } from "@/lib/format";
import type { OrderType } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

function asOrderType(value: FormDataEntryValue | null): OrderType {
  return value === "dabulla" ? "dabulla" : "korean";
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
  const packSizeG = asNum(formData.get("packSizeG"));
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
  if (!productName) throw new Error("Product name is required");

  if (id > 0) {
    await sql(
      `update load_entries
       set loaded_on = $1, product_name = $2, pack_size_label = $3, packs_per_carton = $4, cartons = $5
       where id = $6`,
      [loadedOn, productName, packSizeLabel, packsPerCarton, cartons, id],
    );
  } else {
    await sql(
      `insert into load_entries (loaded_on, product_name, pack_size_label, packs_per_carton, cartons)
       values ($1, $2, $3, $4, $5)`,
      [loadedOn, productName, packSizeLabel, packsPerCarton, cartons],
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
  refresh();
}
