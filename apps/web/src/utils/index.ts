export function formatNumTwoDecimals(value: number): string {
  return value.toFixed(2);
}

export function formatCompactNumber(value: number | null): string {
  if (value === null) return "N/A";

  const abs = Math.abs(value);

  if (abs >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }

  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }

  if (abs >= 1_000) {
    return `${(value / 1_000).toFixed(2)}K`;
  }

  return value.toFixed(2);
}

export function getNumberColorClass(value: number): string {
  return value < 0 ? "text-color-negative" : "text-color-positive";
}