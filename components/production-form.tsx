"use client";

import { useMemo, useState } from "react";
import { saveProduction } from "@/app/actions";
import type { OrderType } from "@/lib/types";

type ProductOption = {
  orderType: OrderType;
  productName: string;
  packSizeG: number | null;
};

export function ProductionForm({ products }: { products: ProductOption[] }) {
  const [orderType, setOrderType] = useState<OrderType>("korean");
  const filtered = useMemo(
    () => products.filter((product) => product.orderType === orderType),
    [products, orderType],
  );
  const [productName, setProductName] = useState(filtered[0]?.productName ?? "");
  const selected = filtered.find((product) => product.productName === productName);

  function resetForm() {
    setOrderType("korean");
    setProductName(
      products.find((product) => product.orderType === "korean")?.productName ?? "",
    );
  }

  return (
    <form
      action={async (formData) => {
        await saveProduction(formData);
        resetForm();
      }}
      className="card form-card"
    >
      <h3>Record production</h3>
      <p className="muted">Add a packing batch. Finished kg and wastage are calculated after save.</p>
      <div className="form-grid">
        <div className="field">
          <label>Date</label>
          <input name="producedOn" type="date" required />
        </div>
        <div className="field">
          <label>Order type</label>
          <select
            name="orderType"
            value={orderType}
            onChange={(event) => {
              const next = event.target.value === "dabulla" ? "dabulla" : "korean";
              setOrderType(next);
              const first = products.find((product) => product.orderType === next);
              setProductName(first?.productName ?? "");
            }}
          >
            <option value="korean">Korean Order</option>
            <option value="dabulla">Dabulla Veggies</option>
          </select>
        </div>
        <div className="field">
          <label>Product</label>
          <select
            name="productName"
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
          >
            {filtered.map((product) => (
              <option key={product.productName} value={product.productName}>
                {product.productName}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Pack size (g)</label>
          <input
            name="packSizeG"
            type="number"
            defaultValue={selected?.packSizeG ?? ""}
            key={`${orderType}-${productName}`}
          />
        </div>
        <div className="field">
          <label>With label</label>
          <input name="withLabel" type="number" min="0" defaultValue={0} />
        </div>
        <div className="field">
          <label>Without label</label>
          <input name="withoutLabel" type="number" min="0" defaultValue={0} />
        </div>
        <div className="field">
          <label>On / Off</label>
          <select name="lineStatus" defaultValue="">
            <option value="">—</option>
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </div>
        <div className="field">
          <label>Raw materials (kg)</label>
          <input name="rawMaterialsKg" type="number" step="0.01" />
        </div>
      </div>
      <button className="btn" type="submit">
        Add production
      </button>
    </form>
  );
}
