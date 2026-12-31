import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { calm } from "../lib/motion";

const STAR =
  '<svg class="ticker-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5l2.2 6.6 6.6-2.4-4.2 5.7 5.8 4-7 .6.4 7-4.6-5.3-4.6 5.3.4-7-7-.6 5.8-4L1.2 5.7l6.6 2.4z"/></svg>';

export function initReveals() {
  if (calm) return;

  // Ticker bergeser halus mengikuti scroll. Tidak berputar tanpa henti.
  const track = document.querySelector<HTMLElement>("#tickerTrack");
  const group = track?.querySelector<HTMLElement>("[data-ticker-group]");
  if (track && group) {
    for (let i = 0; i < 2; i++) {
      const clone = group.cloneNode(true) as HTMLElement;
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    }
    gsap.fromTo(
      track,
      { xPercent: 0 },
      {
        xPercent: -26,
        ease: "none",
        scrollTrigger: {
          trigger: "#ticker",
          start: "top 80%",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  // Reveal terbatas: heading, langkah, kartu cabang, penutup.
  const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]");
  targets.forEach((el) => {
    const items = el.hasAttribute("data-reveal-stagger")
      ? Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
      : [el];
    gsap.from(items, {
      y: 26,
      autoAlpha: 0,
      duration: 0.7,
      ease: "power2.out",
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: "top 86%", once: true },
    });
  });
}

export function buildTickerStars() {
  document.querySelectorAll<HTMLElement>("[data-ticker-sep]").forEach((slot) => {
    slot.innerHTML = STAR;
  });
}
