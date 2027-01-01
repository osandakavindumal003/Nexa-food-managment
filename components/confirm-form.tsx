"use client";

import { useState } from "react";
import { Modal } from "@/components/modal";

export function ConfirmForm({
  action,
  message,
  label,
  className = "btn secondary",
  hidden,
}: {
  action: (formData: FormData) => void | Promise<void>;
  message: string;
  label: string;
  className?: string;
  hidden: Record<string, string | number>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className={className} type="button" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open ? (
        <Modal title="Confirm" onClose={() => setOpen(false)}>
          <p>{message}</p>
          <form action={action} className="modal-actions">
            {Object.entries(hidden).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            <button className="btn secondary" type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn" type="submit">
              Confirm
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
