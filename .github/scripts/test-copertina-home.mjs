// Test della copertina della home (index.html): sui telefoni in verticale la
// prima foto è un ritaglio verticale lato server (c_lfill, al centro, largo 800)
// che copre il riquadro con la stessa inquadratura, e il preload chiede lo
// stesso indirizzo dello sfondo (un solo download); altrove (computer, tablet,
// telefono in orizzontale) resta l'indirizzo c_limit di sempre; ruotando il
// telefono a pagina aperta l'indirizzo segue l'orientamento.
// Playwright su un server locale: node .github/scripts/server-gzip.mjs . <porta>
// Uso: node .github/scripts/test-copertina-home.mjs [http://localhost:<porta>]
// Node, ES module.

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti

const BASE = process.argv[2] || "http://localhost:8198";
let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const IPAD = "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const VERTICALI = [[360, 640, 3], [375, 667, 2], [390, 844, 3], [430, 932, 3]];
/* [larghezza, altezza, densità, mobile, ua, un solo download atteso]: il telefono
   in orizzontale a densità 3 scarica oggi due file (imagesrcset sceglie con la
   densità vera, lo sfondo la ferma a 2) e resta com'era: non si verifica qui */
const ALTRI = [[844, 390, 3, true, IPHONE, false], [768, 1024, 2, true, IPAD, true], [1024, 768, 2, true, IPAD, true],
  [1280, 800, 2, false, null, true], [1920, 1080, 1, false, null, true]];

function nuovoContesto(browser, w, h, dpr, mobile, ua) {
  return browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, userAgent: ua || undefined, reducedMotion: "reduce" });
}

async function apri(ctx) {
  await ctx.addInitScript(() => {
    try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {}
    document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "#iubenda-cs-banner,.iubenda-cs-container,[id^=iubenda]{display:none!important}"; document.head.appendChild(s); });
  });
  const p = await ctx.newPage(); const richieste = []; const avvisi = [];
  p.on("request", (r) => { if (/\/Hero\.jpg_ffkmdy$/.test(r.url())) richieste.push(r.url()); });
  p.on("console", (m) => { if (/preload/i.test(m.text())) avvisi.push(m.text().slice(0, 150)); });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  return { p, richieste, avvisi };
}

function stato(p) {
  return p.evaluate(async () => {
    const e = document.querySelector(".hero-img.attiva"); const q = e.getBoundingClientRect();
    const m = getComputedStyle(e).backgroundImage.match(/url\("?([^")]+)"?\)/); const sfondo = m ? m[1] : "";
    const preload = [...document.querySelectorAll('link[rel="preload"][as="image"]')].filter((l) => !l.media || matchMedia(l.media).matches);
    const v = await new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.onerror = () => r([0, 0]); i.src = sfondo; });
    const s = Math.max(q.width / v[0], q.height / v[1]);
    return { sfondo, preload: preload.map((l) => ({ href: l.href, srcset: l.getAttribute("imagesrcset") || "" })), boxW: q.width, boxH: q.height, fileW: v[0], fileH: v[1],
      copre: v[0] * s >= q.width - 0.5 && v[1] * s >= q.height - 0.5 };
  });
}

(async function main() {
  console.log("Indirizzo base: " + BASE);
  let browser; try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ channel: "chrome" }); }

  for (const [w, h, dpr] of VERTICALI) {
    const e = w + "x" + h + "@" + dpr + " verticale";
    const ctx = await nuovoContesto(browser, w, h, dpr, true, IPHONE);
    const { p, richieste, avvisi } = await apri(ctx);
    const s = await stato(p);
    const ar = Number((s.sfondo.match(/,ar_([\d.]+),/) || [])[1]);
    verifica(e + ": sfondo con ritaglio verticale al centro largo 800", /\/c_lfill,g_center,ar_[\d.]+,w_800,q_auto,f_auto\/Hero\.jpg_ffkmdy$/.test(s.sfondo), s.sfondo);
    verifica(e + ": un solo preload attivo, con lo stesso indirizzo dello sfondo", s.preload.length === 1 && s.preload[0].href === s.sfondo && !s.preload[0].srcset, JSON.stringify(s.preload));
    verifica(e + ": la prima foto si scarica una volta sola", richieste.length === 1 && richieste[0] === s.sfondo, JSON.stringify(richieste));
    verifica(e + ": nessun avviso sul preload in console", avvisi.length === 0, avvisi.join(" ; "));
    verifica(e + ": ritaglio mai più stretto del riquadro (stessa inquadratura, cover taglia solo i lati)", ar >= s.boxW / s.boxH - 0.001, "ar " + ar + " riquadro " + (s.boxW / s.boxH).toFixed(3));
    verifica(e + ": la foto copre il riquadro senza bande vuote", s.copre && s.fileW > 0, s.fileW + "x" + s.fileH + " in " + s.boxW + "x" + s.boxH);
    await ctx.close();
  }

  for (const [w, h, dpr, mobile, ua, unSolo] of ALTRI) {
    const e = w + "x" + h + "@" + dpr + (mobile ? (ua === IPAD ? " tablet" : " telefono in orizzontale") : " computer");
    const ctx = await nuovoContesto(browser, w, h, dpr, mobile, ua);
    const { p, richieste } = await apri(ctx);
    const s = await stato(p);
    verifica(e + ": sfondo come prima (c_limit, nessun ritaglio)", /\/c_limit,w_\d+,q_auto,f_auto\/Hero\.jpg_ffkmdy$/.test(s.sfondo), s.sfondo);
    verifica(e + ": un solo preload attivo, statico con imagesrcset", s.preload.length === 1 && s.preload[0].srcset.indexOf("2400w") !== -1, JSON.stringify(s.preload));
    if (unSolo) verifica(e + ": la prima foto si scarica una volta sola", richieste.length === 1 && richieste[0] === s.sfondo, JSON.stringify(richieste));
    await ctx.close();
  }

  /* rotazione a pagina aperta */
  {
    const ctx = await nuovoContesto(browser, 390, 844, 3, true, IPHONE);
    const { p } = await apri(ctx);
    const a = (await stato(p)).sfondo;
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(2500);
    const b = (await stato(p)).sfondo;
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2500);
    const c = (await stato(p)).sfondo;
    verifica("rotazione: in verticale il ritaglio", /c_lfill,g_center,ar_/.test(a), a);
    verifica("rotazione: girato in orizzontale torna l'indirizzo c_limit", /\/c_limit,w_\d+,q_auto,f_auto\//.test(b), b);
    verifica("rotazione: di nuovo in verticale torna il ritaglio", /c_lfill,g_center,ar_/.test(c), c);
    await ctx.close();
  }

  await browser.close();
  console.log("");
  console.log("Asserzioni: " + ok + " superate, " + falliti + " fallite.");
  const iubendaInRete = rapportoIubenda();
  process.exit((falliti) || iubendaInRete ? 1 : 0);
})();
