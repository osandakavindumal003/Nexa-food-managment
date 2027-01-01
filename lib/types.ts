export type OrderType = "korean" | "dabulla";

export type OrderSchedule = {
  orderType: OrderType;
  dispatchOn: string | null;
  cancelled: boolean;
};

export type OrderLine = {
  id: number;
  orderType: OrderType;
  productName: string;
  packSizeLabel: string | null;
  packSizeG: number | null;
  packsPerCarton: number;
  cartons: number;
  paidRs: number;
  sortOrder: number;
  moq: number;
  production: number;
  remaining: number;
  percentage: number;
};

export type ProductionEntry = {
  id: number;
  producedOn: string;
  orderType: OrderType;
  productName: string;
  packSizeG: number | null;
  withLabel: number;
  withoutLabel: number;
  totalCount: number;
  lineStatus: string | null;
  rawMaterialsKg: number | null;
  productionKg: number | null;
  wastageKg: number | null;
};

export type LoadEntry = {
  id: number;
  loadedOn: string | null;
  productName: string;
  packSizeLabel: string | null;
  packsPerCarton: number;
  cartons: number;
  loadPacks: number;
};

export type DispatchRow = {
  productName: string;
  packSizeLabel: string | null;
  packsPerCarton: number;
  cartons: number;
  moq: number;
  cartonsLoaded: number;
  loadPacks: number;
  cartonsRemaining: number;
  packsRemaining: number;
  percentage: number;
};

export type DailyReportRow = {
  date: string;
  counts: Record<string, number>;
  total: number;
  lineOn: boolean;
};

export type DashboardStats = {
  koreanMoq: number;
  koreanProduction: number;
  dabullaMoq: number;
  dabullaProduction: number;
  totalMoq: number;
  totalProduction: number;
  remaining: number;
  percentage: number;
  paidRs: number;
  withLabel: number;
  withoutLabel: number;
  rawMaterialsKg: number;
  productionKg: number;
  wastageKg: number;
  loadPacks: number;
  dispatchPct: number;
  productsBehind: number;
  productsComplete: number;
};
