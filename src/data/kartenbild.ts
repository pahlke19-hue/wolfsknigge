// Blog-Karten zeigen kleine Kopien (680 px, Endung -karte.webp). Titelbilder bleiben im Original.
const KLEIN = new Set([
  "/images/blog/gassi-tipps.webp",
  "/images/blog/haeuslicher-umgang.webp",
  "/images/blog/hund-angst-silvester.webp",
  "/images/blog/hunde-news.webp",
  "/images/blog/hundetrainer-finden.webp",
  "/images/blog/leinenpoebelei.webp",
  "/images/rene_suka_wald.webp",
  "/images/welpe_mit_kuscheltier.webp",
]);
export const kartenbild = (src: string) => (KLEIN.has(src) ? src.replace(/\.webp$/, "-karte.webp") : src);
