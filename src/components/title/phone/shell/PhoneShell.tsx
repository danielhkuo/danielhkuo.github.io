"use client";

// Stands in for the tap-to-run terminal until it is revived here (plan 2026-12-10, task 6).

export default function PhoneShell({ onClose }: { onClose: () => void }) {
  return (
    <section aria-label="Terminal">
      <button type="button" onClick={onClose}>
        Close
      </button>
    </section>
  );
}
