// Test del collegamento di ritorno in alto (ritorno.js): in ogni pagina che
// carica ritorno.js, ogni a.ritorno verso index.html deve leggere «Riprendi il
// viaggio» già alla fine del DOMContentLoaded (quando tutti gli script della
// pagina hanno disegnato l'intestazione) e ancora a pagina completa, anche con
// gli script in arrivo in ordine e tempi diversi; il link «Home» del footer
// resta «Home»; la home non ha collegamento di ritorno.
// Playwright su un server locale (node .github/scripts/server-gzip.mjs . <porta>).
// Uso: node .github/scripts/test-ritorno.mjs [http://localhost:<porta>]
// Node, ES module.

import { chromium } from "playwright";
import { rapportoIubenda } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti

const BASE = process.argv[2] || "http://localhost:8198";
const TESTO = "Riprendi il viaggio";
const PAGINE = ["index.html", "categoria.html?c=locande", "chisiamo.html", "escape-elenco.html", "escape.html?e=parcines", "in-movimento.html", "guida.html", "hotel.html", "itinerari.html", "itinerario.html?i=islay-jura", "manifesto.html?c=locande", "mappa.html", "racconto.html", "storia.html?s=fedegraziani"];
/* ritardi su singoli file, per cambiare l'ordine e i tempi di arrivo */
const RITARDI = { "senza ritardi": null, "ritorno.js +800 ms": [/\/ritorno\.js(\?|$)/, 800], "motore.js +400 ms": [/\/motore\.js(\?|$)/, 400], "dati +1500 ms": [/\/(guida|hotel|itinerari|storie|escape)\.js(\?|$)/, 1500] };

let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

(async function main() {
  console.log("Indirizzo base: " + BASE);
  let browser; try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ channel: "chrome" }); }
  for (const [nomeRitardo, ritardo] of Object.entries(RITARDI)) {
    for (const pag of PAGINE) {
      const ctx = await browser.newContext({ viewport: { width: 412, height: 823 }, reducedMotion: "reduce" });
      await ctx.addInitScript(() => {
        try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {}
        /* listener su window: DOMContentLoaded vi arriva dopo tutti quelli di document */
        window.addEventListener("DOMContentLoaded", () => {
          window.__ritornoAlDCL = Array.from(document.querySelectorAll("a.ritorno[href='index.html']")).map((a) => a.textContent.trim() || (a.querySelector("svg") ? "[icona]" : "[vuoto]"));
        });
      });
      if (ritardo) await ctx.route(ritardo[0], async (r) => { await new Promise((fine) => setTimeout(fine, ritardo[1])); await r.fallback(); });
      const p = await ctx.newPage();
      const errori = []; p.on("pageerror", (e) => errori.push(e.message));
      await p.goto(BASE + "/" + pag, { waitUntil: "load" });
      await p.waitForFunction(() => document.body.classList.contains("pronto"), null, { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({
        alDCL: window.__ritornoAlDCL || null,
        dopo: Array.from(document.querySelectorAll("a.ritorno[href='index.html']")).map((a) => a.textContent.trim() || (a.querySelector("svg") ? "[icona]" : "[vuoto]")),
        footer: Array.from(document.querySelectorAll("#pie .pie-link a")).map((a) => a.textContent.trim()),
      }));
      const chi = pag + " (" + nomeRitardo + ")";
      if (pag === "index.html") {
        verifica(chi + ": nessun collegamento di ritorno, footer senza «Riprendi il viaggio»", r.dopo.length === 0 && !r.footer.includes(TESTO), JSON.stringify(r));
      } else if (/^(manifesto|storia)\.html/.test(pag)) {
        /* il ritorno in alto porta alla categoria, non a index.html: ritorno.js non lo tocca */
        verifica(chi + ": nessun ritorno verso index.html da riscrivere, footer con «Home»", r.dopo.length === 0 && r.footer[0] === "Home", JSON.stringify(r));
      } else {
        verifica(chi + ": «" + TESTO + "» già alla fine del DOMContentLoaded", r.alDCL && r.alDCL.length > 0 && r.alDCL.every((t) => t === TESTO), JSON.stringify(r.alDCL));
        verifica(chi + ": «" + TESTO + "» a pagina completa, footer con «Home»", r.dopo.length > 0 && r.dopo.every((t) => t === TESTO) && r.footer[0] === "Home", JSON.stringify(r));
      }
      if (errori.length) verifica(chi + ": nessun errore di pagina", false, errori.join(" | "));
      await ctx.close();
    }
  }
  await browser.close();
  console.log("");
  console.log("Asserzioni: " + ok + " superate, " + falliti + " fallite.");
  const inRete = rapportoIubenda();
  process.exit(falliti || inRete ? 1 : 0);
})();
