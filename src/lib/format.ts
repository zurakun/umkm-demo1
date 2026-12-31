import type { Item } from "../data/menu";

export const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

export function priceLabel(item: Item): string {
  return item.max ? `${rp(item.price)}–${item.max.toLocaleString("id-ID")}` : rp(item.price);
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
