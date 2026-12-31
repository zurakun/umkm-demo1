import { defineConfig, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { BRANCHES, SHOP } from "./src/data/shop";
import { MENU, itemFullName } from "./src/data/menu";

const OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "14:00",
    closes: "21:00",
  },
];

function buildJsonLd() {
  const [main, second] = BRANCHES;
  const address = (b: typeof main) => ({
    "@type": "PostalAddress",
    streetAddress: b.street,
    addressLocality: b.locality,
    addressRegion: b.region,
    postalCode: b.postal,
    addressCountry: "ID",
  });
  const geo = (b: typeof main) => ({
    "@type": "GeoCoordinates",
    latitude: b.lat,
    longitude: b.lng,
  });

  const menu = {
    "@type": "Menu",
    name: `Menu ${SHOP.name}`,
    hasMenuSection: MENU.map((cat) => ({
      "@type": "MenuSection",
      name: cat.label,
      hasMenuItem: cat.items.map((item) => ({
        "@type": "MenuItem",
        name: itemFullName(cat, item),
        ...(item.note ? { description: item.note } : {}),
        offers: {
          "@type": "Offer",
          priceCurrency: "IDR",
          ...(item.max
            ? {
                priceSpecification: {
                  "@type": "PriceSpecification",
                  minPrice: item.price,
                  maxPrice: item.max,
                  priceCurrency: "IDR",
                },
              }
            : { price: item.price }),
        },
      })),
    })),
  };

  return {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    "@id": "#cireng-isi-by-anggel",
    name: SHOP.name,
    alternateName: main.placeName,
    description:
      "Jajanan sore: cireng isi mulai Rp1.000, cireng chili oil, mie jebew, kwetiau, wonton, dimsum, pasta, dan camilan manis di Rancapanggung dan Cililin, Bandung Barat.",
    servesCuisine: ["Jajanan Indonesia", "Cireng", "Makanan ringan"],
    priceRange: "Rp",
    telephone: `+${SHOP.wa}`,
    sameAs: [`https://www.tiktok.com/@${SHOP.tiktok}`, "https://maps.app.goo.gl/zcg8cqcG2wWagomH9"],
    address: address(main),
    geo: geo(main),
    openingHoursSpecification: OPENING_HOURS,
    hasMenu: menu,
    department: {
      "@type": "FoodEstablishment",
      name: `${SHOP.name} Cabang ${second.name}`,
      telephone: `+${SHOP.wa}`,
      address: address(second),
      geo: geo(second),
      openingHoursSpecification: OPENING_HOURS,
    },
  };
}

function jsonLdPlugin(): Plugin {
  return {
    name: "cireng-jsonld",
    transformIndexHtml(html) {
      const json = JSON.stringify(buildJsonLd()).replace(/</g, "\\u003c");
      return html.replace("<!--JSONLD-->", `<script type="application/ld+json">${json}</script>`);
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), jsonLdPlugin()],
});
