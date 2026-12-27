// Test SEO di base delle pagine storia (storia.html?s=...): meta description
// (lunghezza 70-170 caratteri, unica tra tutte le storie), attributo alt su
// ogni img, nessuna immagine informativa (copertina, galleria) con alt vuoto,
// zero errori di console. Playwright su un server locale:
// node .github/scripts/server-gzip.mjs . <porta>
// Uso: node .github/scripts/test-seo-base.mjs [http://localhost:<porta>]
// Node, ES module.

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti

const BASE = process.argv[2] || "http://localhost:8198";
let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

/* immagini informative: copertina e galleria della storia */
const INFORMATIVE = "#storia-copertina img, #storia-galleria img";

(async function main() {
  console.log("Indirizzo base: " + BASE);
  const browser = await avviaBrowser();
  const contesto = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
  await contesto.addInitScript(() => { try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {} });

  /* elenco delle storie dai dati della pagina */
  const p0 = await contesto.newPage();
  await p0.goto(BASE + "/storia.html");
  const chiavi = await p0.evaluate(() => Object.keys(T42.storie));
  /* senza ?s=: resta la description generica dell'HTML statico */
  const generica = await p0.evaluate(() => (document.querySelector('meta[name="description"]') || {}).content || "");
  verifica("storia.html senza ?s=: description generica nell'HTML (" + generica.length + " caratteri)", generica.length >= 70 && generica.length <= 170, generica);
  await p0.close();
  console.log("Storie: " + chiavi.length);

  const descrizioni = {};
  for (const k of chiavi) {
    const pagina = await contesto.newPage();
    const errori = [], mancanti = [];
    /* copertine locali indicate in dati.js ma assenti in assets/ (storie «presto
       online»): problema dei dati, già presente prima; segnalato, non bloccante */
    pagina.on("response", (resp) => { if (resp.status() === 404 && /\/assets\/[^/]+-copertina\.[a-z]+$/.test(resp.url())) mancanti.push(resp.url().split("/").slice(-2).join("/")); });
    pagina.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const t = msg.text();
      if (/cloudflareinsights\.com|iubenda/.test(t)) return;
      if (t === "Failed to load resource: net::ERR_FAILED") return;
      errori.push(t);
    });
    pagina.on("pageerror", (e) => errori.push("pageerror: " + e.message));
    await pagina.goto(BASE + "/storia.html?s=" + encodeURIComponent(k));
    await pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    const r = await pagina.evaluate((sel) => ({
      descrizioni: Array.from(document.querySelectorAll('meta[name="description"]')).map((m) => m.getAttribute("content") || ""),
      senzaAlt: Array.from(document.querySelectorAll("img")).filter((im) => !im.hasAttribute("alt")).map((im) => (im.closest("[id]") || {}).id + ":" + (im.getAttribute("src") || "").slice(-40)),
      informativeVuote: Array.from(document.querySelectorAll(sel)).filter((im) => !(im.getAttribute("alt") || "").trim()).length,
      /* le foto 2-N della copertina possono nascere senza src/srcset: i dati devono
         esserci comunque, negli attributi veri o in data-src/data-srcset (anche il <source>) */
      copertineIncomplete: Array.from(document.querySelectorAll("#storia-copertina img")).filter((im) => {
        const pieno = (a) => !!(im.getAttribute(a) || "").trim();
        const fonte = im.parentElement.tagName === "PICTURE" ? im.parentElement.querySelector("source") : null;
        const fontePiena = !fonte || !!((fonte.getAttribute("srcset") || fonte.getAttribute("data-srcset") || "").trim());
        return !((pieno("src") && pieno("srcset")) || (pieno("data-src") && pieno("data-srcset"))) || !fontePiena;
      }).map((im) => im.getAttribute("alt")),
      immagini: document.querySelectorAll("img").length,
      informative: document.querySelectorAll(sel).length,
    }), INFORMATIVE);
    const d = r.descrizioni[0] || "";
    descrizioni[k] = d;
    verifica(k + ": una sola meta description, " + d.length + " caratteri (70-170)", r.descrizioni.length === 1 && d.length >= 70 && d.length <= 170, JSON.stringify(r.descrizioni));
    verifica(k + ": description senza trattini lunghi", !/[—–]/.test(d), d);
    verifica(k + ": tutte le " + r.immagini + " img hanno l'attributo alt", r.senzaAlt.length === 0, r.senzaAlt.join(", "));
    verifica(k + ": nessuna delle " + r.informative + " immagini informative con alt vuoto", r.informativeVuote === 0, r.informativeVuote + " vuote");
    verifica(k + ": ogni foto di copertina ha src e srcset (o data-src e data-srcset)", r.copertineIncomplete.length === 0, r.copertineIncomplete.join(" / "));
    const errori404 = errori.filter((t) => /status of 404/.test(t));
    const altriErrori = errori.filter((t) => !/status of 404/.test(t));
    const spiegati = errori404.length > 0 && errori404.length <= mancanti.length;
    if (spiegati) console.log("AVVISO " + k + ": copertina assente nel sito (" + mancanti.join(", ") + "), errore 404 già presente prima");
    verifica(k + ": zero errori di console" + (spiegati ? " (oltre al 404 della copertina assente)" : ""), altriErrori.length === 0 && (errori404.length === 0 || spiegati), errori.join(" / "));
    await pagina.close();
  }

  const valori = Object.values(descrizioni);
  const doppie = valori.filter((d, i) => valori.indexOf(d) !== i);
  verifica("description uniche tra le " + valori.length + " storie", doppie.length === 0, doppie.join(" / "));

  await browser.close();
  console.log("\nAsserzioni: " + (ok + falliti) + "  |  OK: " + ok + "  |  FAIL: " + falliti);
  const iubendaInRete = rapportoIubenda();
  process.exit((falliti) || iubendaInRete ? 1 : 0);
})();
