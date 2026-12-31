import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { calm } from "../lib/motion";

const FILLINGS = ["Ayam suwir", "Ayam ori", "Jando", "Baso", "Keju", "Usus", "Ati ampela"];

export function initBelah() {
  const section = document.querySelector<HTMLElement>("#belah");
  if (!section) return;

  const countEl = section.querySelector<HTMLElement>("#fillCount");
  const nameEl = section.querySelector<HTMLElement>("#fillName");
  const fillGroup = section.querySelector<SVGGElement>("#fillGroup");
  const left = section.querySelector<SVGGElement>(".half-left");
  const right = section.querySelector<SVGGElement>(".half-right");
  if (!countEl || !nameEl || !fillGroup || !left || !right) return;

  const bars = Array.from(section.querySelectorAll<HTMLElement>(".fill-dots span"));
  const rimDots = Array.from(section.querySelectorAll<SVGCircleElement>(".rim-dot"));
  const cutfaces = Array.from(section.querySelectorAll<SVGGElement>(".cutface"));
  const bits = Array.from(section.querySelectorAll<SVGGElement>(".fill-bit"));
  const crumbs = Array.from(section.querySelectorAll<SVGElement>(".crumb"));
  const steam = Array.from(section.querySelectorAll<SVGPathElement>(".steam-wisp"));

  let active = -1;
  const setFilling = (index: number, animate: boolean) => {
    const i = Math.max(0, Math.min(FILLINGS.length - 1, index));
    if (i === active) return;
    active = i;
    countEl.textContent = `Isi ${i + 1} dari ${FILLINGS.length}`;
    nameEl.textContent = FILLINGS[i];
    bars.forEach((bar, n) => bar.classList.toggle("is-active", n === i));
    rimDots.forEach((dot, n) => dot.classList.toggle("is-active", n === i));

    if (animate && !calm) {
      gsap.fromTo(
        nameEl,
        { yPercent: 40, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.28, ease: "power2.out", overwrite: "auto" },
      );
      gsap.fromTo(
        fillGroup,
        { scale: 1.07 },
        { scale: 1, duration: 0.32, ease: "back.out(2)", overwrite: "auto", transformOrigin: "50% 52%" },
      );
    }
  };

  const finalState = () => {
    gsap.set(left, { x: -76, y: 4, rotation: -10, transformOrigin: "50% 90%" });
    gsap.set(right, { x: 76, y: 4, rotation: 10, transformOrigin: "50% 90%" });
    cutfaces.forEach((el) => gsap.set(el, { autoAlpha: 1 }));
    gsap.set(fillGroup, { scale: 1, autoAlpha: 1, transformOrigin: "50% 52%" });
    bits.forEach((bit) =>
      gsap.set(bit, {
        x: Number(bit.dataset.dx ?? 0),
        y: Number(bit.dataset.dy ?? 0),
        scale: 1,
        autoAlpha: 1,
      }),
    );
    crumbs.forEach((crumb) =>
      gsap.set(crumb, {
        x: Number(crumb.dataset.dx ?? 0),
        y: Number(crumb.dataset.dy ?? 0),
        scale: 1,
        autoAlpha: 1,
      }),
    );
    gsap.set(steam, { autoAlpha: 0.85, y: 0, scale: 1 });
    setFilling(0, false);
  };

  const canPin = !calm && window.matchMedia("(min-height: 560px)").matches;
  if (!canPin) {
    section.classList.add("is-calm");
    finalState();
    return;
  }

  // Kondisi awal: cireng masih utuh, isian tersembunyi di balik kedua belahan.
  gsap.set(fillGroup, { scale: 0.55, autoAlpha: 0, transformOrigin: "50% 52%" });
  gsap.set(bits, { x: 0, y: 0, scale: 0.3, autoAlpha: 0 });
  gsap.set(crumbs, { x: 0, y: 0, scale: 0, autoAlpha: 0 });
  gsap.set(steam, { y: 24, scale: 0.85, autoAlpha: 0, transformOrigin: "50% 100%" });
  cutfaces.forEach((el) => gsap.set(el, { autoAlpha: 0 }));

  const fillStart = 0.42;
  const fillSpan = 0.56;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 1.55)}`,
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (p >= fillStart) {
          const i = Math.min(
            FILLINGS.length - 1,
            Math.floor(((p - fillStart) / fillSpan) * FILLINGS.length),
          );
          setFilling(i, true);
        }
      },
    },
  });

  tl.to(left, { x: -76, y: 4, rotation: -10, duration: 0.3, ease: "power2.inOut", transformOrigin: "50% 90%" }, 0)
    .to(right, { x: 76, y: 4, rotation: 10, duration: 0.3, ease: "power2.inOut", transformOrigin: "50% 90%" }, 0)
    .to(cutfaces, { autoAlpha: 1, duration: 0.12, ease: "power1.out" }, 0.05)
    .to(fillGroup, { scale: 1, autoAlpha: 1, duration: 0.22, ease: "power2.out" }, 0.14)
    .to(
      bits,
      {
        x: (i: number) => Number(bits[i]?.dataset.dx ?? 0),
        y: (i: number) => Number(bits[i]?.dataset.dy ?? 0),
        scale: 1,
        autoAlpha: 1,
        duration: 0.26,
        stagger: 0.012,
        ease: "back.out(1.8)",
      },
      0.16,
    )
    .to(
      crumbs,
      {
        x: (i: number) => Number(crumbs[i]?.dataset.dx ?? 0),
        y: (i: number) => Number(crumbs[i]?.dataset.dy ?? 0),
        scale: 1,
        autoAlpha: 1,
        duration: 0.22,
        stagger: 0.02,
        ease: "back.out(2.2)",
      },
      0.24,
    )
    .to(steam, { y: 0, scale: 1, autoAlpha: 0.85, duration: 0.32, stagger: 0.04, ease: "power1.out" }, 0.2)
    .to({}, { duration: 0.58 }, fillStart);

  setFilling(0, false);
}
