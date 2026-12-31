import { getShopStatus } from "../lib/time";

export function initStatus() {
  const pills = Array.from(document.querySelectorAll<HTMLElement>("[data-shop-status]"));
  if (!pills.length) return;

  const paint = () => {
    const status = getShopStatus();
    pills.forEach((pill) => {
      pill.dataset.open = String(status.open);
      const text = pill.querySelector<HTMLElement>("[data-status-text]");
      if (text) text.textContent = status.label;
    });
  };

  paint();
  window.setInterval(paint, 30000);
}
