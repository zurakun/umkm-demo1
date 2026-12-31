import { SHOP } from "../data/shop";

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export type ShopStatus = { open: boolean; label: string };

function nowJakarta() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = WEEKDAY_INDEX[get("weekday")] ?? new Date().getDay();
  const hour = Number(get("hour"));
  const minute = Number(get("minute"));
  return { day, minutes: hour * 60 + minute };
}

export function getShopStatus(): ShopStatus {
  const now = nowJakarta();
  const openMin = SHOP.open * 60;
  const closeMin = SHOP.close * 60;
  const isOpenDay = (d: number) => SHOP.days.includes(d);

  if (isOpenDay(now.day) && now.minutes >= openMin && now.minutes < closeMin) {
    return { open: true, label: `Buka sekarang · sampai ${SHOP.close}.00 WIB` };
  }

  // Cari hari buka berikutnya. Kalau hari ini buka tapi belum jam buka, tetap "hari ini".
  let offset = 0;
  if (!(isOpenDay(now.day) && now.minutes < openMin)) {
    offset = 1;
    while (offset < 8 && !isOpenDay((now.day + offset) % 7)) offset++;
  }
  const targetDay = (now.day + offset) % 7;
  const when = offset === 0 ? "hari ini" : offset === 1 ? "besok" : `hari ${DAY_NAMES[targetDay]}`;
  return { open: false, label: `Lagi tutup · buka ${when}, ${SHOP.open}.00 WIB` };
}
