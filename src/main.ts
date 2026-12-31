import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initHero } from "./components/hero";
import { initMenu } from "./components/menu";
import { initCart } from "./components/cart";
import { initStatus } from "./components/status";
import { initLocations } from "./components/locations";
import { initBelah } from "./animations/belah";
import { buildTickerStars, initReveals } from "./animations/reveal";
import { calm } from "./lib/motion";

gsap.registerPlugin(ScrollTrigger);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
ScrollTrigger.config({ ignoreMobileResize: true });

buildTickerStars();
initStatus();
initCart();
initMenu();
initLocations();

if (calm) {
  // Mode tenang: belah cireng tampil dalam kondisi akhir tanpa pin.
  initBelah();
} else {
  initHero();
  initBelah();
  initReveals();
}

window.addEventListener("load", () => ScrollTrigger.refresh());
if (document.fonts?.ready) {
  document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined);
}
