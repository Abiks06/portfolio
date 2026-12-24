"use client";

import { Icon } from "@/components/icons";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="button">
      Save as PDF <Icon name="print" />
    </button>
  );
}
