"use client";

import { useMemo, useState } from "react";
import { Modal } from "@/components/modal";

export type ExportTable = {
  title: string;
  columns: string[];
  rows: (string | number)[][];
};

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function excelXml(table: ExportTable, selected: string[]) {
  const indexes = table.columns
    .map((column, index) => (selected.includes(column) ? index : -1))
    .filter((index) => index >= 0);
  const header = indexes.map((index) => `<Cell><Data ss:Type="String">${escapeXml(table.columns[index])}</Data></Cell>`).join("");
  const body = table.rows
    .map((row) => {
      const cells = indexes
        .map((index) => {
          const value = row[index] ?? "";
          const numeric = typeof value === "number";
          return `<Cell><Data ss:Type="${numeric ? "Number" : "String"}">${escapeXml(String(value))}</Data></Cell>`;
        })
        .join("");
      return `<Row>${cells}</Row>`;
    })
    .join("");
  return `<?xml version="1.0"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="Nexa"><Table><Row>${header}</Row>${body}</Table></Worksheet>
</Workbook>`;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function ExportDialog({ tables }: { tables: ExportTable[] }) {
  const [open, setOpen] = useState(false);
  const columns = useMemo(
    () => [...new Set(tables.flatMap((table) => table.columns))],
    [tables],
  );
  const [selected, setSelected] = useState<string[]>(columns);

  function openDialog() {
    setSelected(columns);
    setOpen(true);
  }

  function downloadExcel() {
    const table = tables[0];
    if (!table) return;
    download(`${table.title}.xls`, excelXml(table, selected), "application/vnd.ms-excel");
  }

  function downloadPdf() {
    const table = tables[0];
    if (!table) return;
    const indexes = table.columns
      .map((column, index) => (selected.includes(column) ? index : -1))
      .filter((index) => index >= 0);
    const html = `<html><head><title>${table.title}</title>
      <style>body{font-family:sans-serif} table{border-collapse:collapse;width:100%} th,td{border:1px solid #ccc;padding:6px;text-align:left} th{background:#1f6b45;color:white}</style>
      </head><body><h1>${table.title}</h1><table><thead><tr>${indexes
        .map((index) => `<th>${table.columns[index]}</th>`)
        .join("")}</tr></thead><tbody>${table.rows
        .map(
          (row) =>
            `<tr>${indexes.map((index) => `<td>${row[index] ?? ""}</td>`).join("")}</tr>`,
        )
        .join("")}</tbody></table></body></html>`;
    const popup = window.open("", "_blank");
    if (!popup) return;
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    popup.print();
  }

  return (
    <>
      <button className="btn secondary" type="button" onClick={openDialog}>
        Print
      </button>
      {open ? (
        <Modal title="Print columns" onClose={() => setOpen(false)}>
          <div className="modal-actions">
            <button className="btn secondary" type="button" onClick={() => setSelected(columns)}>
              Select all
            </button>
            <button className="btn secondary" type="button" onClick={() => setSelected([])}>
              Clear
            </button>
          </div>
          <div className="column-picks">
            {columns.map((column) => (
              <label key={column}>
                <input
                  type="checkbox"
                  checked={selected.includes(column)}
                  onChange={() =>
                    setSelected((current) =>
                      current.includes(column)
                        ? current.filter((item) => item !== column)
                        : [...current, column],
                    )
                  }
                />
                {column}
              </label>
            ))}
          </div>
          <div className="modal-actions">
            <button className="btn" type="button" onClick={downloadExcel}>
              Download Excel
            </button>
            <button className="btn secondary" type="button" onClick={downloadPdf}>
              Download PDF
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
