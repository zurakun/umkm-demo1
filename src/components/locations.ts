// Peta baru dimuat saat mendekati viewport supaya halaman tetap ringan.
export function initLocations() {
  const frames = Array.from(document.querySelectorAll<HTMLIFrameElement>(".map-frame[data-src]"));
  if (!frames.length) return;

  const load = (frame: HTMLIFrameElement) => {
    if (frame.src) return;
    const wrap = frame.closest<HTMLElement>(".map-wrap");
    frame.addEventListener(
      "load",
      () => {
        wrap?.classList.add("is-loaded");
      },
      { once: true },
    );
    frame.src = frame.dataset.src ?? "";
  };

  if (!("IntersectionObserver" in window)) {
    frames.forEach(load);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        load(entry.target as HTMLIFrameElement);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "400px 0px" },
  );
  frames.forEach((frame) => observer.observe(frame));
}
