import type { CSSProperties } from "react";

/** One black-to-white scale for every matrix and heatmap: 0 is white, the maximum is black, values between are shades of gray. */
export function shade(ratio: number): CSSProperties {
  const r = Math.min(1, Math.max(0, Number.isFinite(ratio) ? ratio : 0));
  return {
    backgroundColor: `rgba(23, 23, 23, ${r.toFixed(3)})`,
    color: r > 0.5 ? "#FFFFFF" : "#171717",
    boxShadow: "inset 0 0 0 1px #E5E5E5",
  };
}
