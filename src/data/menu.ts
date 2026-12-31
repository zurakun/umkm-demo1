export type Item = {
  id: string;
  name: string;
  note?: string;
  price: number;
  max?: number;
};

export type Category = {
  id: string;
  label: string;
  prefix?: string;
  image: string;
  items: Item[];
};

export type MenuEntry = {
  item: Item;
  category: Category;
  fullName: string;
  label: string;
};

// Format: "nama:harga" (ribuan), rentang "nama:7-15", porsi dalam kurung "nama (4 pcs):5".
const RAW: Array<{ id: string; label: string; prefix?: string; image: string; items: string }> = [
  {
    id: "cireng",
    label: "Cireng",
    image: "cireng",
    items:
      "Cireng ayam suwir:1|Cireng ayam ori:1|Cireng jando:1|Cireng baso:1|Cireng keju:1|Cireng usus:1|Cireng ati ampela:1|Cireng chili oil (4 pcs):5|Cireng chili oil (8 pcs):10|Cikumy (5 pcs):10",
  },
  {
    id: "mie",
    label: "Mie Jebew",
    prefix: "Mie Jebew",
    image: "mie",
    items:
      "Ori:8|Mentai:10|Wonton:10|Baso kecil:10|Baso besar:12|Chicken katsu:13|Chicken crispy:15",
  },
  {
    id: "kwetiau",
    label: "Kwetiau Jebew",
    prefix: "Kwetiau Jebew",
    image: "kwetiau",
    items: "Ori:8|Wonton:10|Baso kecil:10|Baso besar:12|Katsu:13|Chicken crispy:15",
  },
  {
    id: "wonton",
    label: "Wonton",
    image: "wonton",
    items: "Wonton kuah (5 pcs):10|Wonton chili oil (5 pcs):10",
  },
  {
    id: "dimsum",
    label: "Dimsum",
    image: "dimsum",
    items:
      "Dimsum goreng:12|Udang keju:10|Ekado:10|Dimsum kukus (3):11|Dimsum mentai (4):15|Dimsum mentai (6):22",
  },
  {
    id: "pasta",
    label: "Pasta & Chicken",
    image: "pasta",
    items:
      "Spaghetti carbonara:12|Spaghetti bolognese:12|Mac and cheese:15|Chicken wings + mac and cheese:20|Chicken wings + french fries:20|French fries + mac and cheese:15|Chicken + mac and cheese + fries:25|Chicken + mac and cheese:20|Chicken french fries:17|Chicken wings:20",
  },
  {
    id: "snack",
    label: "Snack",
    image: "snack",
    items:
      "Tahu kocek:10|Corndog:10|French fries:7|Mix sosis:10|Mix kentang sosis nugget:15|Tempura:7-15|Basreng chili oil:7-15|Kebab manis:10|Kebab ori:10|Burger ori:10|Tahu isi (3 pcs):10|Tahu baso (3 pcs):12|Tambah telor:3|Tambah keju:2",
  },
  {
    id: "manis",
    label: "Manis",
    image: "manis",
    items: "Churros:10|Pisang keju:10|Pisang kembung:7-15|Cheese roll:10|Roti bakar:5-10|Lumpia ubi ungu (4 pcs):10",
  },
];

function parseItems(catId: string, raw: string): Item[] {
  return raw.split("|").map((chunk, i) => {
    const [rawName, rawPrice] = chunk.split(":");
    const match = rawName.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    const name = (match ? match[1] : rawName).trim();
    const note = match ? match[2].trim() : undefined;
    const [low, high] = rawPrice.split("-").map((n) => Number(n) * 1000);
    return {
      id: `${catId}-${i}`,
      name,
      ...(note ? { note } : {}),
      price: low,
      ...(high ? { max: high } : {}),
    };
  });
}

export const MENU: Category[] = RAW.map((c) => ({
  id: c.id,
  label: c.label,
  ...(c.prefix ? { prefix: c.prefix } : {}),
  image: c.image,
  items: parseItems(c.id, c.items),
}));

export function itemFullName(cat: Category, item: Item): string {
  return cat.prefix ? `${cat.prefix} ${item.name}` : item.name;
}

export function itemLabel(cat: Category, item: Item): string {
  const full = itemFullName(cat, item);
  return item.note ? `${full} (${item.note})` : full;
}

export const ITEMS: Map<string, MenuEntry> = new Map();
for (const category of MENU) {
  for (const item of category.items) {
    ITEMS.set(item.id, { item, category, fullName: itemFullName(category, item), label: itemLabel(category, item) });
  }
}
