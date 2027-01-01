"use client";

import { useMemo, useState } from "react";
import { saveLoad } from "@/app/actions";

type ProductOption = {
  productName: string;
  packSizeLabel: string | null;
  packsPerCarton: number;
};

export function LoadForm({ products }: { products: ProductOption[] }) {
  const [productName, setProductName] = useState(products[0]?.productName ?? "");
  const selected = useMemo(
    () => products.find((product) => product.productName === productName),
    [products, productName],
  );

  return (
    <form action={saveLoad} className="card form-card">
      <h3>Record a load</h3>
      <p className="muted">Pack count is cartons loaded × packs per carton.</p>
      <div className="form-grid">
        <div className="field">
          <label>Date</label>
          <input name="loadedOn" type="date" />
        </div>
        <div className="field">
          <label>Product</label>
          <select
            name="productName"
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
          >
            {products.map((product) => (
              <option key={product.productName} value={product.productName}>
                {product.productName}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Pack size</label>
          <input
            name="packSizeLabel"
            defaultValue={selected?.packSizeLabel ?? ""}
            key={`pack-${productName}`}
          />
        </div>
        <div className="field">
          <label>Packs per carton</label>
          <input
            name="packsPerCarton"
            type="number"
            min="0"
            defaultValue={selected?.packsPerCarton ?? 0}
            key={`ppc-${productName}`}
          />
        </div>
        <div className="field">
          <label>Cartons loaded</label>
          <input name="cartons" type="number" min="0" defaultValue={0} />
        </div>
      </div>
      <button className="btn" type="submit">
        Add load
      </button>
    </form>
  );
}
