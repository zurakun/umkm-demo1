import gsap from "gsap";
import { BRANCHES, SHOP } from "../data/shop";
import { ITEMS } from "../data/menu";
import { esc, priceLabel, rp } from "../lib/format";
import { calm } from "../lib/motion";
import { flyToCart } from "../animations/keranjang";

type Cart = Record<string, number>;
type Prefs = { branch: string; level: string; note: string };

const CART_KEY = "cireng-anggel-cart-v1";
const PREFS_KEY = "cireng-anggel-prefs-v1";

let cart: Cart = {};
let prefs: Prefs = {
  branch: BRANCHES[0]?.id ?? "rancapanggung",
  level: "1",
  note: "",
};
let shownTotal = 0;
let totalTween: gsap.core.Tween | null = null;
let closing = false;
let initialized = false;

let fabEl!: HTMLButtonElement;
let fabLabel!: HTMLElement;
let dlg!: HTMLDialogElement;
let panel!: HTMLElement;
let closeBtn!: HTMLButtonElement;
let rowsEl!: HTMLElement;
let totalEl!: HTMLElement;
let rangeNote!: HTMLElement;
let sendBtn!: HTMLButtonElement;
let copyBtn!: HTMLButtonElement;
let preview!: HTMLElement;
let previewText!: HTMLElement;
let branchSel!: HTMLSelectElement;
let levelSel!: HTMLSelectElement;
let noteInput!: HTMLInputElement;
let demoNote!: HTMLElement;
let liveEl!: HTMLElement;

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? "{}") as Record<string, unknown>;
    cart = {};
    for (const [id, qty] of Object.entries(raw)) {
      const n = Math.floor(Number(qty));
      if (ITEMS.has(id) && Number.isFinite(n) && n > 0) cart[id] = Math.min(99, n);
    }
  } catch {
    cart = {};
  }
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as Partial<Prefs>;
    prefs = {
      branch: BRANCHES.some((b) => b.id === p.branch) ? String(p.branch) : (BRANCHES[0]?.id ?? "rancapanggung"),
      level: ["1", "2", "3"].includes(String(p.level)) ? String(p.level) : "1",
      note: typeof p.note === "string" ? p.note.slice(0, 140) : "",
    };
  } catch {
    prefs = { branch: BRANCHES[0]?.id ?? "rancapanggung", level: "1", note: "" };
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    /* penyimpanan lokal tidak tersedia, keranjang tetap jalan di memori */
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* abaikan */
  }
}

function announce(message: string) {
  if (!liveEl) return;
  liveEl.textContent = "";
  window.setTimeout(() => {
    liveEl.textContent = message;
  }, 30);
}

const countItems = () => Object.values(cart).reduce((a, b) => a + b, 0);
const calcTotal = () =>
  Object.entries(cart).reduce((sum, [id, qty]) => sum + (ITEMS.get(id)?.item.price ?? 0) * qty, 0);
const hasRange = () => Object.keys(cart).some((id) => ITEMS.get(id)?.item.max);
const totalText = () => `${hasRange() ? "mulai " : ""}${rp(calcTotal())}`;

function rowTemplate(id: string): string {
  const entry = ITEMS.get(id);
  if (!entry) return "";
  const qty = cart[id] ?? 0;
  const label = esc(entry.label);
  return `<div>
      <p class="cart-row-name">${label}</p>
      <p class="cart-row-price">${priceLabel(entry.item)}</p>
    </div>
    <div class="stepper">
      <button type="button" data-dec="${id}" aria-label="Kurangi jumlah ${label}">−</button>
      <output aria-label="Jumlah ${label}">${qty}</output>
      <button type="button" data-inc="${id}" aria-label="Tambah jumlah ${label}">+</button>
    </div>`;
}

function syncRows() {
  const ids = Object.keys(cart);
  if (!ids.length) {
    rowsEl.innerHTML = `<li class="cart-empty">
      <p>Keranjang masih kosong. Pilih menu dulu, nanti pesanannya dirapikan jadi satu pesan WhatsApp.</p>
      <button class="btn btn--ink btn--sm" type="button" data-goto-menu>Lihat menu</button>
    </li>`;
    return;
  }
  rowsEl.querySelector(".cart-empty")?.remove();
  rowsEl.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
    if (!(row.dataset.row && row.dataset.row in cart)) row.remove();
  });
  ids.forEach((id, index) => {
    let row = rowsEl.querySelector<HTMLElement>(`[data-row="${id}"]`);
    if (!row) {
      row = document.createElement("li");
      row.className = "cart-row";
      row.dataset.row = id;
      row.innerHTML = rowTemplate(id);
    }
    if (rowsEl.children[index] !== row) rowsEl.insertBefore(row, rowsEl.children[index] ?? null);
    const out = row.querySelector("output");
    if (out) out.textContent = String(cart[id]);
  });
}

function paintTotal(animate: boolean) {
  const target = calcTotal();
  const prefix = hasRange() ? "mulai " : "";
  rangeNote.hidden = !(hasRange() && countItems() > 0);

  if (animate && !calm) {
    totalTween?.kill();
    const state = { v: shownTotal };
    totalTween = gsap.to(state, {
      v: target,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: () => {
        shownTotal = state.v;
        totalEl.textContent = `${prefix}${rp(shownTotal)}`;
      },
      onComplete: () => {
        shownTotal = target;
        totalEl.textContent = `${prefix}${rp(target)}`;
      },
    });
  } else {
    totalTween?.kill();
    shownTotal = target;
    totalEl.textContent = `${prefix}${rp(target)}`;
  }
}

function paintFab(animate: boolean) {
  const count = countItems();
  // Saat kosong, keranjang cukup ikon bulat supaya tidak menutupi konten di layar kecil.
  fabEl.classList.toggle("fab--compact", count === 0);
  fabLabel.textContent = count ? `${count} item · ${totalText()}` : "Keranjang";
  fabEl.setAttribute(
    "aria-label",
    count ? `Buka keranjang, ${count} item, total ${totalText()}` : "Buka keranjang",
  );
  if (animate && !calm) {
    gsap.fromTo(
      fabEl,
      { scale: 1.1 },
      { scale: 1, duration: 0.45, ease: "back.out(2.2)", overwrite: "auto", clearProps: "transform" },
    );
  }
}

function hidePreview() {
  preview.hidden = true;
  previewText.textContent = "";
  copyBtn.textContent = "Salin pesan";
}

function render(animateFab: boolean, animateTotal: boolean) {
  syncRows();
  paintTotal(animateTotal);
  paintFab(animateFab);
  sendBtn.disabled = countItems() === 0;
  hidePreview();
  saveCart();
}

function updateQty(id: string, delta: number) {
  const current = cart[id] ?? 0;
  const next = Math.max(0, Math.min(99, current + delta));
  if (next === current) return;
  if (next === 0) delete cart[id];
  else cart[id] = next;

  render(false, true);
  const entry = ITEMS.get(id);
  if (entry) {
    announce(next === 0 ? `${entry.label} dihapus dari keranjang.` : `${entry.label} sekarang ${next} di keranjang.`);
  }
  if (next === 0 && dlg.open) {
    const nextFocus =
      rowsEl.querySelector<HTMLButtonElement>("[data-dec]") ??
      rowsEl.querySelector<HTMLButtonElement>("[data-goto-menu]") ??
      closeBtn;
    nextFocus?.focus();
  }
}

function buildMessage(): string {
  const branch = BRANCHES.find((b) => b.id === prefs.branch)?.name ?? BRANCHES[0]?.name ?? "";
  const lines = Object.keys(cart).map((id) => `- ${cart[id]}x ${ITEMS.get(id)?.label ?? id}`);
  const parts = [
    `Halo ${SHOP.name}, saya mau pesan:`,
    ...lines,
    `Ambil di: ${branch}`,
    `Level pedas: ${prefs.level}`,
  ];
  const note = prefs.note.trim();
  if (note) parts.push(`Catatan: ${note}`);
  parts.push(`Total: ${totalText()}`);
  return parts.join("\n");
}

function showPreview() {
  previewText.textContent = buildMessage();
  preview.hidden = false;
  copyBtn.textContent = "Salin pesan";
  if (!calm) {
    gsap.fromTo(
      preview,
      { y: 10, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.32, ease: "power2.out", clearProps: "all" },
    );
  }
  requestAnimationFrame(() => {
    preview.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  });
}

async function copyPreview() {
  const text = previewText.textContent ?? "";
  if (!text) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    ok = false;
  }
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch {
      ok = false;
    }
  }
  copyBtn.textContent = ok ? "Tersalin" : "Gagal menyalin";
  announce(ok ? "Pesan tersalin." : "Pesan gagal disalin. Salin manual dari kotak contoh pesan.");
  window.setTimeout(() => {
    if (copyBtn.textContent !== "Salin pesan") copyBtn.textContent = "Salin pesan";
  }, 2200);
}

function openCart() {
  if (dlg.open) return;
  dlg.showModal();
  document.documentElement.classList.add("is-locked");
  render(false, false);
  if (!calm) {
    gsap.fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" });
    const kids = rowsEl.querySelectorAll(".cart-row, .cart-empty");
    if (kids.length) {
      gsap.from(kids, { y: 14, autoAlpha: 0, duration: 0.35, stagger: 0.04, delay: 0.12, clearProps: "all" });
    }
  }
}

function closeCart() {
  if (!dlg.open || closing) return;
  closing = true;
  const done = () => {
    closing = false;
    dlg.close();
  };
  if (calm) {
    done();
    return;
  }
  gsap.to(panel, {
    yPercent: 100,
    duration: 0.3,
    ease: "power2.in",
    overwrite: "auto",
    onComplete: done,
  });
}

export function addToCart(id: string, source?: Element) {
  if (!initialized || !ITEMS.has(id)) return;
  cart[id] = Math.min(99, (cart[id] ?? 0) + 1);
  render(false, false);
  const entry = ITEMS.get(id);
  if (entry) announce(`${entry.label} ditambah. Keranjang ${countItems()} item.`);
  if (source) flyToCart(source, fabEl);
}

export function initCart() {
  fabEl = document.querySelector<HTMLButtonElement>("#fab")!;
  dlg = document.querySelector<HTMLDialogElement>("#cart")!;
  if (!fabEl || !dlg) return;

  fabLabel = dlg.ownerDocument.querySelector<HTMLElement>("#fabLabel")!;
  panel = dlg.querySelector<HTMLElement>(".cart-panel")!;
  closeBtn = dlg.querySelector<HTMLButtonElement>("#cartClose")!;
  rowsEl = dlg.querySelector<HTMLElement>("#cartRows")!;
  totalEl = dlg.querySelector<HTMLElement>("#cartTotal")!;
  rangeNote = dlg.querySelector<HTMLElement>("#cartRangeNote")!;
  sendBtn = dlg.querySelector<HTMLButtonElement>("#cartSend")!;
  copyBtn = dlg.querySelector<HTMLButtonElement>("#copyMessage")!;
  preview = dlg.querySelector<HTMLElement>("#waPreview")!;
  previewText = dlg.querySelector<HTMLElement>("#previewText")!;
  branchSel = dlg.querySelector<HTMLSelectElement>("#cartBranch")!;
  levelSel = dlg.querySelector<HTMLSelectElement>("#cartLevel")!;
  noteInput = dlg.querySelector<HTMLInputElement>("#cartNote")!;
  demoNote = dlg.querySelector<HTMLElement>("#cartDemoNote")!;
  liveEl = document.querySelector<HTMLElement>("#cartLive")!;

  loadState();
  branchSel.value = prefs.branch;
  levelSel.value = prefs.level;
  noteInput.value = prefs.note;
  demoNote.hidden = SHOP.kirimKeWA;

  fabEl.addEventListener("click", openCart);
  closeBtn.addEventListener("click", closeCart);

  dlg.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCart();
  });
  dlg.addEventListener("click", (event) => {
    if (event.target === dlg) closeCart();
  });
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("is-locked");
    gsap.set(panel, { clearProps: "transform" });
  });

  rowsEl.addEventListener("click", (event) => {
    const btn = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!btn) return;
    if (btn.dataset.gotoMenu !== undefined) {
      closeCart();
      window.setTimeout(
        () => document.querySelector("#menu")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }),
        calm ? 0 : 340,
      );
      return;
    }
    const id = btn.dataset.inc ?? btn.dataset.dec;
    if (!id) return;
    updateQty(id, btn.dataset.inc ? 1 : -1);
  });

  branchSel.addEventListener("change", () => {
    prefs.branch = branchSel.value;
    savePrefs();
    hidePreview();
  });
  levelSel.addEventListener("change", () => {
    prefs.level = levelSel.value;
    savePrefs();
    hidePreview();
  });
  noteInput.addEventListener("input", () => {
    prefs.note = noteInput.value.slice(0, 140);
    savePrefs();
    hidePreview();
  });

  sendBtn.addEventListener("click", () => {
    if (sendBtn.disabled) return;
    if (!Object.keys(cart).length) return;
    if (SHOP.kirimKeWA) {
      const url = `https://wa.me/${SHOP.wa}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, "_blank", "noopener");
    } else {
      showPreview();
    }
  });
  copyBtn.addEventListener("click", copyPreview);

  initialized = true;
  render(false, false);
}
