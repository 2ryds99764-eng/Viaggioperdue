// Test della copertina ritagliata delle storie (storia.html): il <picture> usa
// il ritaglio lato server solo sui telefoni in verticale, la copertina si scarica
// una sola volta (preload e <img> scelgono lo stesso file) e sullo schermo
// l'inquadratura resta quella dell'immagine intera.
// Playwright su un server locale: node .github/scripts/server-gzip.mjs . <porta>
// Uso: node .github/scripts/test-copertina-ritaglio.mjs [http://localhost:<porta>]
// Node, ES module.

import { chromium } from "playwright";

const BASE = process.argv[2] || "http://localhost:8198";
let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

/* storie con originali orizzontali, verticale (nessun ritaglio) e ruotato (a_-90) */
const STORIE = ["pietrelevate", "dani-maison", "trois-couronnes", "caravella", "ghianda"];
const VERTICALI = [[360, 640], [360, 780], [375, 667], [390, 664], [390, 844], [400, 900], [412, 823], [430, 700], [430, 932]];
const ALTRI = [[844, 390], [768, 1024], [1280, 800]];
/* differenza media ammessa (0-255) fra le due versioni ridotte di 8 volte:
   resta sotto per mezzo pixel di arrotondamento e ricompressione, sale se
   l'inquadratura si sposta davvero */
const SOGLIA_MEDIA_RIDOTTA = 5;

(async function main() {
  console.log("Indirizzo base: " + BASE);
  const browser = await avviaBrowser();
  const confronto = await browser.newPage();

  async function differenza(a, b) {
    return confronto.evaluate(async ([x, y]) => {
      async function carica(b64) { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); return im; }
      function pixel(im, scala) {
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width / scala)); c.height = Math.max(1, Math.round(im.height / scala));
        const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, c.width, c.height);
        return g.getImageData(0, 0, c.width, c.height).data;
      }
      const A = await carica(x), B = await carica(y);
      if (A.width !== B.width || A.height !== B.height) return { errore: "dimensioni diverse" };
      const a = pixel(A, 8), b = pixel(B, 8);
      let s = 0, n = 0;
      for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) { s += Math.abs(a[i + k] - b[i + k]); n++; }
      return { media: s / n };
    }, [a.toString("base64"), b.toString("base64")]);
  }

  for (const k of STORIE) {
    for (const [w, h] of VERTICALI.concat(ALTRI)) {
      const verticale = VERTICALI.some(([x, y]) => x === w && y === h);
      const etichetta = k + " " + w + "×" + h;
      const contesto = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.75, isMobile: w < 900, hasTouch: w < 900, reducedMotion: "reduce" });
      await contesto.addInitScript(() => { try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {} });
      const pagina = await contesto.newPage();
      await pagina.route(/iubenda\.com/, (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      const richieste = [];
      pagina.on("request", (r) => { if (/res\.cloudinary\.com/.test(r.url())) richieste.push(r.url()); });
      await pagina.goto(BASE + "/storia.html?s=" + k, { waitUntil: "load" });
      await pagina.waitForFunction(() => { const im = document.querySelector("#storia-copertina img"); return im && im.complete && im.naturalWidth > 0; });
      await pagina.waitForTimeout(500);
      const stato = await pagina.evaluate(() => {
        const img = document.querySelector("#storia-copertina img");
        const source = img.parentElement.tagName === "PICTURE" ? img.parentElement.querySelector("source") : null;
        const candidati = []
          .concat((img.getAttribute("srcset") || "").split(", "))
          .concat(source ? source.getAttribute("srcset").split(", ") : [])
          .map((x) => x.trim().split(" ")[0]).filter(Boolean)
          /* stessa forma degli indirizzi richiesti (caratteri accentati codificati) */
          .map((x) => new URL(x, location.href).href)
          /* la stessa foto può comparire anche nella galleria (altra larghezza): non è la copertina */
          .filter((u) => !Array.from(document.querySelectorAll("img")).some((o) => !o.closest("#storia-copertina") && (o.currentSrc === u || o.src === u)));
        return {
          cs: img.currentSrc,
          candidati,
          sourceAttiva: !!source && matchMedia(source.getAttribute("media")).matches,
          preload: Array.from(document.querySelectorAll('link[rel="preload"][as="image"]')).map((l) => ({ media: l.getAttribute("media") || "", attivo: !l.getAttribute("media") || matchMedia(l.getAttribute("media")).matches })),
        };
      });
      const ritaglio = /if_ar_gt_[0-9.]+\/c_fill/.test(stato.cs);
      if (verticale) verifica(etichetta + ": telefono in verticale, copertina ritagliata dal <source>", stato.sourceAttiva && ritaglio, stato.cs.split("/upload/")[1]);
      else verifica(etichetta + ": nessun <source> attivo, immagine intera come prima", !stato.sourceAttiva && !ritaglio, stato.cs.split("/upload/")[1]);
      /* una sola copertina scaricata, ed è quella mostrata */
      const scaricate = richieste.filter((u) => stato.candidati.indexOf(u) !== -1);
      verifica(etichetta + ": copertina richiesta una volta sola (" + scaricate.length + ") e uguale a currentSrc", scaricate.length === 1 && scaricate[0] === stato.cs, scaricate.map((u) => u.split("/upload/")[1]).join(" | "));
      verifica(etichetta + ": un solo preload attivo su " + stato.preload.length, stato.preload.filter((p) => p.attivo).length === 1, JSON.stringify(stato.preload));
      if (verticale) {
        /* stessa inquadratura: la stessa pagina con l'immagine intera (tolto il <source>) */
        const conRitaglio = await pagina.locator("#storia-copertina").screenshot();
        await pagina.evaluate(async () => {
          const img = document.querySelector("#storia-copertina img");
          img.parentElement.querySelectorAll("source").forEach((s) => s.remove());
          await new Promise((r) => setTimeout(r, 50));
          if (!img.complete) await new Promise((r) => { img.onload = r; img.onerror = r; });
          await img.decode().catch(() => {});
        });
        await pagina.waitForTimeout(300);
        const intera = await pagina.locator("#storia-copertina").screenshot();
        const d = await differenza(conRitaglio, intera);
        verifica(etichetta + ": stessa inquadratura dell'immagine intera (differenza media ridotta " + (d.media != null ? d.media.toFixed(2) : "?") + "/255)", d.media != null && d.media <= SOGLIA_MEDIA_RIDOTTA, d.errore || "");
      }
      await contesto.close();
    }
  }

  /* barra del browser che si ritira o ricompare: l'altezza cambia, la sorgente no
     (nessun secondo download, stessa currentSrc) */
  for (const k of ["pietrelevate", "dani-maison"]) {
    for (const [w, h1, h2] of [[390, 664, 750], [360, 640, 580], [360, 640, 700], [412, 823, 763], [412, 823, 883]]) {
      const etichetta = k + " " + w + "×" + h1 + " → " + w + "×" + h2;
      const contesto = await browser.newContext({ viewport: { width: w, height: h1 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
      const pagina = await contesto.newPage();
      await pagina.route(/iubenda\.com/, (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
      await pagina.goto(BASE + "/storia.html?s=" + k, { waitUntil: "load" });
      await pagina.waitForFunction(() => { const im = document.querySelector("#storia-copertina img"); return im && im.complete && im.naturalWidth > 0; });
      const id = await pagina.evaluate(() => document.querySelector("#storia-copertina img").currentSrc.split("/").pop());
      const prima = await pagina.evaluate(() => document.querySelector("#storia-copertina img").currentSrc);
      const dopoRichieste = [];
      pagina.on("request", (r) => { if (r.url().endsWith("/" + id)) dopoRichieste.push(r.url()); });
      await pagina.setViewportSize({ width: w, height: h2 });
      await pagina.waitForTimeout(1500);
      const dopo = await pagina.evaluate(() => document.querySelector("#storia-copertina img").currentSrc);
      verifica(etichetta + ": stessa copertina (ritagliata) e nessuna nuova richiesta", prima === dopo && /if_ar_gt_/.test(dopo) && dopoRichieste.length === 0, (prima === dopo ? "" : "currentSrc cambiata; ") + dopoRichieste.length + " richieste");
      await contesto.close();
    }
  }

  await browser.close();
  console.log("\nAsserzioni: " + (ok + falliti) + "  |  OK: " + ok + "  |  FAIL: " + falliti);
  process.exit(falliti ? 1 : 0);
})();
