"use client";

/** Opens the browser's print dialog, where "Save as PDF" makes the file. */
export function PrintButton({ label = "Save as PDF" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-dark" onClick={() => window.print()}>
      {label}
    </button>
  );
}
