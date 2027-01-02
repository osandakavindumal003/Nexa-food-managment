export type OrderType = string;

export type OrderStatus = "planned" | "operating" | "completed" | "cancelled";

export type OrderRecord = {
  id: string;
  name: string;
  code: string;
  status: OrderStatus;
  dispatchOn: string | null;
};

export type OrderSchedule = {
  orderType: OrderType;
  dispatchOn: string | null;
  cancelled: boolean;
};

export type Purchase = {
  id: number;
  purchasedOn: string;
  orderId: string | null;
  productName: string | null;
  material: string;
  quantity: number;
  unit: string | null;
  unitCost: number;
  transport: number;
  paymentStatus: string;
  supplier: string | null;
  reference: string | null;
  notes: string | null;
  totalCost: number;
};

export type HistoryRow = {
  id: number;
  orderId: string;
  orderName: string;
  dispatchOn: string | null;
  status: string;
  loadingSeconds: number;
  createdAt: string;
  snapshot?: unknown;
};

export type OrderLine = {
  id: number;
  sku: string;
  orderType: OrderType;
  productName: string;
  packSizeLabel: string | null;
  packSizeG: number | null;
  packsPerCarton: number;
  cartons: number;
  cartonSize: string;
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
  orderId: string | null;
  cartonSize: string | null;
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
