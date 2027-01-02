import { trimName } from "@/lib/format";
import type { LoadEntry, OrderLine, ProductionEntry } from "@/lib/types";

export type StockLot = {
  id: number;
  line: OrderLine;
  producedOn: string;
  withLabel: number;
  withoutLabel: number;
  total: number;
};

function sameLine(line: OrderLine, entry: ProductionEntry) {
  return (
    entry.orderType === line.orderType &&
    trimName(entry.productName) === trimName(line.productName) &&
    (entry.packSizeG ?? null) === (line.packSizeG ?? null)
  );
}

function loadedFor(line: OrderLine, loads: LoadEntry[]) {
  return loads
    .filter(
      (load) =>
        (load.orderId ?? "") === line.orderType &&
        trimName(load.productName) === trimName(line.productName) &&
        (load.packSizeLabel ?? "") === (line.packSizeLabel ?? ""),
    )
    .reduce((sum, load) => sum + load.loadPacks, 0);
}

export function stockLots(
  lines: OrderLine[],
  production: ProductionEntry[],
  loads: LoadEntry[],
): StockLot[] {
  const lots: StockLot[] = [];
  for (const line of lines) {
    const entries = production
      .filter((entry) => sameLine(line, entry))
      .sort((a, b) => a.producedOn.localeCompare(b.producedOn) || a.id - b.id)
      .map((entry) => ({
        id: entry.id,
        line,
        producedOn: entry.producedOn,
        withLabel: entry.withLabel,
        withoutLabel: entry.withoutLabel,
        total: entry.totalCount,
      }));
    let remainingLoad = loadedFor(line, loads);
    for (const lot of entries) {
      const takeWith = Math.min(lot.withLabel, remainingLoad);
      lot.withLabel -= takeWith;
      remainingLoad -= takeWith;
      const takeWithout = Math.min(lot.withoutLabel, remainingLoad);
      lot.withoutLabel -= takeWithout;
      remainingLoad -= takeWithout;
      lot.total = lot.withLabel + lot.withoutLabel;
    }
    lots.push(...entries);
  }
  return lots;
}

export function summaryStock(
  lines: OrderLine[],
  lots: StockLot[],
  production: ProductionEntry[],
) {
  return lines.map((line) => {
    const remaining = lots
      .filter((lot) => lot.line.id === line.id)
      .reduce((sum, lot) => sum + lot.total, 0);
    const producedWithout = production
      .filter((entry) => sameLine(line, entry))
      .reduce((sum, entry) => sum + entry.withoutLabel, 0);
    const withoutLabel = Math.min(producedWithout, remaining);
    return {
      line,
      withLabel: remaining - withoutLabel,
      withoutLabel,
      remaining,
    };
  });
}
