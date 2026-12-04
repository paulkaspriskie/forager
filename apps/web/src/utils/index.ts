export function formatNumTwoDecimals(value: number): string {
  return value.toFixed(2);
}

export function getNumberColorClass(value: number): string {
  return value < 0 ? "text-color-negative" : "text-color-positive";
}