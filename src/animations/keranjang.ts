import gsap from "gsap";
import { calm } from "../lib/motion";

// Item terbang ke keranjang mengikuti kurva, supaya jelas ke mana barang masuk.
export function flyToCart(from: Element, to: Element) {
  if (calm) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const x0 = a.left + a.width / 2;
  const y0 = a.top + a.height / 2;
  const x2 = b.left + b.width / 2;
  const y2 = b.top + b.height / 2;
  const x1 = (x0 + x2) / 2 - 70;
  const y1 = Math.min(y0, y2) - 130;

  const dot = document.createElement("span");
  dot.className = "fly-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);
  gsap.set(dot, { left: x0, top: y0, xPercent: -50, yPercent: -50 });

  const state = { t: 0 };
  gsap.to(state, {
    t: 1,
    duration: 0.62,
    ease: "power1.in",
    onUpdate: () => {
      const t = state.t;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
      gsap.set(dot, { x: x - x0, y: y - y0, scale: 1 - 0.3 * t, rotation: t * 220 });
    },
    onComplete: () => {
      dot.remove();
      gsap.fromTo(
        to,
        { scale: 1.12 },
        { scale: 1, duration: 0.45, ease: "back.out(2.4)", overwrite: "auto", clearProps: "transform" },
      );
    },
  });
}
