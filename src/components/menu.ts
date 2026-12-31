import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MENU, type Category, type Item, itemFullName } from "../data/menu";
import { esc, priceLabel } from "../lib/format";
import { calm } from "../lib/motion";
import { addToCart } from "./cart";

const PLUS_ICON =
  '<svg class="icon-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const CHECK_ICON =
  '<svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

let activeId = MENU[0]?.id ?? "";
let token = 0;

function rowHtml(cat: Category, item: Item): string {
  const full = itemFullName(cat, item);
  const note = item.note ? `<span class="menu-row-note">${esc(item.note)}</span>` : "";
  return `<li class="menu-row">
    <div class="menu-row-main">
      <span class="menu-row-name">${esc(item.name)}</span>${note}
      <span class="menu-row-leader" aria-hidden="true"></span>
      <span class="menu-row-price">${priceLabel(item)}</span>
    </div>
    <button class="add-btn" type="button" data-add="${item.id}" aria-label="Tambah ${esc(full)} ke keranjang">${PLUS_ICON}${CHECK_ICON}</button>
  </li>`;
}

export function initMenu() {
  const tabsEl = document.querySelector<HTMLElement>("#tabs");
  const listEl = document.querySelector<HTMLUListElement>("#menuList");
  const panelEl = document.querySelector<HTMLElement>("#menuPanel");
  const labelEl = document.querySelector<HTMLElement>("#menuCatLabel");
  const countEl = document.querySelector<HTMLElement>("#menuCount");
  const photoEl = document.querySelector<HTMLImageElement>("#menuPhoto");
  const tagEl = document.querySelector<HTMLElement>("#menuPhotoTag");
  if (!tabsEl || !listEl || !panelEl || !labelEl || !countEl || !photoEl || !tagEl) return;

  const pill = document.createElement("span");
  pill.id = "tabPill";
  pill.className = "tab-pill";
  pill.setAttribute("aria-hidden", "true");
  tabsEl.innerHTML =
    MENU.map(
      (c) =>
        `<button class="tab" type="button" role="tab" id="tab-${c.id}" aria-selected="false" aria-controls="menuPanel" tabindex="-1" data-tab="${c.id}">${esc(c.label)}</button>`,
    ).join("");
  tabsEl.prepend(pill);
  const tabButtons = Array.from(tabsEl.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  const placePill = (btn: HTMLButtonElement, animate: boolean) => {
    const tabRect = tabsEl.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const target = {
      x: btnRect.left - tabRect.left + tabsEl.scrollLeft,
      y: btnRect.top - tabRect.top + tabsEl.scrollTop,
      width: btnRect.width,
      height: btnRect.height,
      autoAlpha: 1,
    };
    if (animate && !calm) gsap.to(pill, { ...target, duration: 0.36, ease: "power3.out", overwrite: "auto" });
    else gsap.set(pill, target);
  };

  const paint = (cat: Category) => {
    labelEl.textContent = cat.label;
    countEl.textContent = `${cat.items.length} pilihan`;
    panelEl.setAttribute("aria-labelledby", `tab-${cat.id}`);
    listEl.innerHTML = cat.items.length
      ? cat.items.map((it) => rowHtml(cat, it)).join("")
      : '<li class="menu-empty">Belum ada menu di kategori ini.</li>';

    const src = `/images/${cat.image}.webp`;
    const applyPhoto = () => {
      photoEl.src = src;
      photoEl.alt = `Foto ${cat.label} Cireng Isi by Anggel`;
      tagEl.textContent = cat.label;
      if (!calm) {
        gsap.fromTo(
          photoEl,
          { scale: 1.06, autoAlpha: 0.45 },
          { scale: 1, autoAlpha: 1, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity,visibility" },
        );
      }
    };
    const preload = new Image();
    preload.onload = applyPhoto;
    preload.onerror = applyPhoto;
    preload.src = src;
    if (photoEl.getAttribute("src") === src) applyPhoto();
  };

  const renderCategory = (cat: Category, animate: boolean) => {
    const my = ++token;
    const rows = Array.from(listEl.children) as HTMLElement[];

    const swap = () => {
      if (my !== token) return;
      paint(cat);
      if (animate && !calm) {
        gsap.fromTo(
          Array.from(listEl.children),
          { y: 14, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.4,
            stagger: 0.035,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
            onComplete: () => ScrollTrigger.refresh(),
          },
        );
      } else {
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    };

    if (animate && !calm && rows.length) {
      gsap.to(rows, {
        y: -8,
        autoAlpha: 0,
        duration: 0.15,
        stagger: 0.01,
        ease: "power1.in",
        overwrite: "auto",
        onComplete: swap,
      });
    } else {
      swap();
    }
  };

  const activate = (id: string, animate: boolean, focusTab = false) => {
    const cat = MENU.find((c) => c.id === id);
    if (!cat) return;
    const changed = id !== activeId;
    activeId = id;
    tabButtons.forEach((btn) => {
      const selected = btn.dataset.tab === id;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });
    const activeBtn = tabButtons.find((btn) => btn.dataset.tab === id);
    if (activeBtn) {
      placePill(activeBtn, animate);
      if (focusTab) activeBtn.focus();
      const centered = activeBtn.offsetLeft - (tabsEl.clientWidth - activeBtn.offsetWidth) / 2;
      tabsEl.scrollTo({ left: Math.max(0, centered), behavior: animate && !calm ? "smooth" : "auto" });
    }
    if (changed || !listEl.children.length) renderCategory(cat, animate && changed);
    updateFade();
  };

  tabsEl.addEventListener("click", (event) => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[role="tab"]');
    if (!btn?.dataset.tab || btn.dataset.tab === activeId) return;
    activate(btn.dataset.tab, true);
  });

  tabsEl.addEventListener("keydown", (event) => {
    const current = tabButtons.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    let next = -1;
    if (event.key === "ArrowRight") next = (current + 1) % tabButtons.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + tabButtons.length) % tabButtons.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabButtons.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const target = tabButtons[next];
    if (target.dataset.tab) activate(target.dataset.tab, true, true);
  });

  const addTimers = new WeakMap<Element, number>();
  listEl.addEventListener("click", (event) => {
    const btn = (event.target as Element).closest<HTMLButtonElement>(".add-btn");
    if (!btn?.dataset.add) return;
    addToCart(btn.dataset.add, btn);
    btn.classList.add("is-added");
    const old = addTimers.get(btn);
    if (old) window.clearTimeout(old);
    addTimers.set(
      btn,
      window.setTimeout(() => btn.classList.remove("is-added"), 950),
    );
  });

  const updateFade = () => {
    const max = tabsEl.scrollWidth - tabsEl.clientWidth;
    tabsEl.classList.toggle("fade-left", tabsEl.scrollLeft > 4 && max > 4);
    tabsEl.classList.toggle("fade-right", tabsEl.scrollLeft < max - 4 && max > 4);
  };
  tabsEl.addEventListener("scroll", updateFade, { passive: true });

  const reposition = () => {
    const activeBtn = tabButtons.find((btn) => btn.dataset.tab === activeId);
    if (activeBtn) placePill(activeBtn, false);
    updateFade();
  };
  window.addEventListener("resize", reposition, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(reposition).observe(tabsEl);
  if (document.fonts?.ready) document.fonts.ready.then(reposition).catch(() => undefined);

  activate(activeId, false);
}
