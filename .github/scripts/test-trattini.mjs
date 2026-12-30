// Cerca trattini lunghi (U+2014) nel testo reso di tutte le pagine del sito:
// stesse pagine di test-risposte-errore (ogni storia, categoria, itinerario,
// escape, guida, hotel, itinerari, escape-elenco, in-movimento, mappa, home e pagine fisse),
// più la home con la data del browser fissata a metà luglio, per vedere anche
// il banner estivo (visibile solo da giugno a settembre), e la home come prima
// visita (contesto nuovo, «Rifiuta tutto» sul banner dei cookie, poi l'overlay di
// benvenuto deve comparire).
// Profilo telefono (412×823, dpr 1,75), Accept delle immagini senza image/jxl,
// ogni pagina scorsa fino in fondo. Controlla: testo reso (innerText), title,
// meta description, meta og:* e twitter:*, attributi alt, aria-label e title,
// JSON-LD. Esce con 1 se trova un trattino lungo, con pagina, punto e 40
// caratteri attorno. Si lancia a mano prima di pubblicare, non è nell'hook.
// Uso: node .github/scripts/test-trattini.mjs [--base https://www.viaggioperdue.com]

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti
import fs from "node:fs";
import vm from "node:vm";

const iBase = process.argv.indexOf("--base");
const BASE = (iBase !== -1 ? process.argv[iBase + 1] : "https://www.viaggioperdue.com").replace(/\/$/, "");
const PARALLELE = 4;
const UA = "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36";

/* elenco delle pagine dai dati locali, come test-risposte-errore */
const sandbox = {}; sandbox.window = sandbox;
const contestoVm = vm.createContext(sandbox);
function esegui(file) { return new vm.Script(fs.readFileSync(file, "utf8") + "\n;(T42);", { filename: file }).runInContext(contestoVm); }
const T42 = esegui("dati.js"); sandbox.T42 = T42;
esegui("storie.js"); esegui("itinerari.js"); esegui("escape.js");

const LUGLIO = "index.html (data fissata a metà luglio)";
const PRIMA_VISITA = "index.html (prima visita, overlay di benvenuto)";
const pagine = [
  "index.html", LUGLIO, PRIMA_VISITA, "guida.html", "hotel.html", "itinerari.html", "escape-elenco.html", "in-movimento.html", "mappa.html",
  "racconto.html", "manifesto.html", "chisiamo.html",
  ...(T42.categorie || []).map((c) => "categoria.html?c=" + encodeURIComponent(c.id)),
  ...Object.keys(T42.storie || {}).map((k) => "storia.html?s=" + encodeURIComponent(k)),
  ...Object.keys(T42.itinerari || {}).map((k) => "itinerario.html?i=" + encodeURIComponent(k)),
  ...Object.keys(T42.escape || {}).map((k) => "escape.html?e=" + encodeURIComponent(k)),
];

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

async function visita(browser, voce) {
  const percorso = voce === LUGLIO || voce === PRIMA_VISITA ? "index.html" : voce;
  const contesto = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, userAgent: UA, isMobile: true, hasTouch: true });
  /* l'overlay di benvenuto si salta, tranne che nella prima visita (contesto nuovo, nessun localStorage) */
  if (voce !== PRIMA_VISITA) await contesto.addInitScript(() => { try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {} });
  const pagina = await contesto.newPage();
  if (voce === LUGLIO) await pagina.clock.setFixedTime(new Date(new Date().getFullYear(), 6, 15, 12, 0, 0));
  await pagina.route("**/*", async (route) => {
    if (bloccato(route.request().url())) return route.fallback(); // al blocco (iubenda, statistiche), non in rete
    const req = route.request();
    if (req.resourceType() !== "image") return route.continue();
    const h = await req.allHeaders();
    const accept = (h["accept"] || "").split(",").map((x) => x.trim()).filter((x) => !/^image\/jxl/.test(x)).join(",");
    return route.continue({ headers: { ...h, accept } });
  });
  let esito;
  try {
    await pagina.goto(BASE + "/" + percorso, { waitUntil: "load", timeout: 60000 });
    await pagina.waitForFunction(() => document.body && document.body.classList.contains("pronto"), null, { timeout: 20000 }).catch(() => {});
    /* prima visita: con iubenda bloccato il banner dei cookie non compare e
       l'overlay di benvenuto si apre da solo (motore.js lo apre subito se gli
       script di iubenda non sono stati caricati); si aspetta l'overlay */
    let overlay = null;
    if (voce === PRIMA_VISITA) {
      overlay = await pagina.waitForSelector("#benvenuto-overlay .conc-modale", { state: "visible", timeout: 10000 }).then(() => true).catch(() => false);
    }
    for (let i = 0; i < 80; i++) {
      const fine = await pagina.evaluate(() => { window.scrollBy(0, Math.round(innerHeight * 0.8)); return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; });
      await pagina.waitForTimeout(120);
      if (fine) break;
    }
    await pagina.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    esito = await pagina.evaluate(() => {
      const LUNGO = "—";
      const trovati = [];
      function cerca(punto, testo) {
        testo = String(testo || "");
        let i = testo.indexOf(LUNGO);
        while (i !== -1) {
          trovati.push({ punto, attorno: (testo.slice(Math.max(0, i - 40), i) + "[—]" + testo.slice(i + 1, i + 41)).replace(/\s+/g, " ") });
          i = testo.indexOf(LUNGO, i + 1);
        }
      }
      cerca("testo reso", document.body.innerText);
      cerca("title", document.title);
      document.querySelectorAll('meta[name="description"]').forEach((m) => cerca("meta description", m.getAttribute("content")));
      document.querySelectorAll('meta[property^="og:"], meta[name^="og:"], meta[name^="twitter:"], meta[property^="twitter:"]').forEach((m) => cerca("meta " + (m.getAttribute("property") || m.getAttribute("name")), m.getAttribute("content")));
      document.querySelectorAll("[alt]").forEach((e) => cerca("alt", e.getAttribute("alt")));
      document.querySelectorAll("[aria-label]").forEach((e) => cerca("aria-label", e.getAttribute("aria-label")));
      document.querySelectorAll("[title]").forEach((e) => cerca("attributo title", e.getAttribute("title")));
      document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => cerca("JSON-LD", s.textContent.replace(/\\u2014/gi, LUNGO)));
      const banner = document.getElementById("banner-estate");
      return { trovati, banner: banner ? getComputedStyle(banner).display !== "none" : null };
    });
    esito.overlay = overlay;
    if (voce === PRIMA_VISITA && !overlay) esito.errore = "l'overlay di benvenuto non è comparso alla prima visita";
  } catch (e) {
    esito = { trovati: [], errore: e.message.split("\n")[0] };
  }
  await contesto.close();
  return esito;
}

(async function main() {
  const inizio = Date.now();
  console.log(`Base: ${BASE} | pagine: ${pagine.length} | profilo telefono 412×823, dpr 1,75, Accept immagini senza image/jxl`);
  const browser = await avviaBrowser();
  const risultati = {};
  let prossima = 0;
  async function lavoratore() {
    while (prossima < pagine.length) { const p = pagine[prossima++]; risultati[p] = await visita(browser, p); }
  }
  await Promise.all(Array.from({ length: PARALLELE }, lavoratore));
  await browser.close();

  const durata = ((Date.now() - inizio) / 1000).toFixed(0);
  let totale = 0, errori = 0;
  console.log(`\nPagine visitate: ${Object.keys(risultati).length} | durata: ${durata} s`);
  for (const p of pagine) {
    const r = risultati[p];
    if (r.errore) { errori++; console.log(`  PAGINA NON CARICATA ${p}: ${r.errore}`); continue; }
    totale += r.trovati.length;
    for (const t of r.trovati) console.log(`  ${p} | ${t.punto} | …${t.attorno}…`);
  }
  const l = risultati[LUGLIO];
  console.log(`\nBanner estivo con la data a metà luglio: ${l && l.banner ? "visibile" : "NON visibile"} (senza data fissata: ${risultati["index.html"] && risultati["index.html"].banner ? "visibile" : "nascosto"})`);
  const pv = risultati[PRIMA_VISITA];
  console.log(`Overlay di benvenuto alla prima visita: ${pv && pv.overlay ? "comparso e controllato" : "NON comparso"}`);
  console.log(`Trattini lunghi trovati: ${totale}${errori ? ` | pagine non caricate: ${errori}` : ""}`);
  const iubendaInRete = rapportoIubenda();
  process.exit((totale || errori) || iubendaInRete ? 1 : 0);
})();
