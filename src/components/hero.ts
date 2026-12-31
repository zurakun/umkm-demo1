import gsap from "gsap";
import { calm } from "../lib/motion";

export function initHero() {
  if (calm) return;
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero) return;

  const q = gsap.utils.selector(hero);
  const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.12 });

  tl.from(q(".hero-nav > *"), { y: -14, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, 0)
    .from(q("[data-hero-line]"), { yPercent: 112, duration: 0.95, stagger: 0.1, ease: "expo.out" }, 0.12)
    .from(q("[data-hero-status]"), { y: 16, autoAlpha: 0, duration: 0.5 }, 0.28)
    .from(q("[data-hero-item]"), { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.08 }, 0.36)
    .from(
      q(".hero-photo-wrap--main"),
      { y: 70, rotation: -9, scale: 0.9, autoAlpha: 0, duration: 0.85, ease: "back.out(1.4)" },
      0.34,
    )
    .from(
      q(".hero-photo-wrap--back"),
      { y: 50, rotation: 10, scale: 0.88, autoAlpha: 0, duration: 0.8, ease: "back.out(1.4)" },
      0.46,
    )
    .from(
      q("[data-hero-sticker]"),
      { scale: 0.4, rotation: -34, autoAlpha: 0, duration: 0.6, ease: "back.out(1.9)" },
      0.72,
    );
}
