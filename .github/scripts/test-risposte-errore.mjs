// Giro di tutte le pagine del sito in cerca di risposte di errore (stato >= 400)
// e di errori di console: ogni storia, ogni categoria, ogni itinerario, ogni
// escape, guida, hotel, itinerari, escape-elenco, in-movimento, mappa, home e le pagine fisse.
// Profilo telefono come misura-mobile.mjs (412×823, dpr 1,75), Accept delle
// immagini senza image/jxl. Ogni pagina viene scorsa fino in fondo.
// L'elenco delle pagine viene dai dati locali (dati.js, storie.js, itinerari.js,
// escape.js). È lento: non va nell'hook, si lancia a mano.
// Uso: node .github/scripts/test-risposte-errore.mjs [--base https://www.viaggioperdue.com]
// Esce con 1 se trova problemi sul sito (i problemi di terze parti sono
// riportati a parte e non fanno fallire). Node, ES module, Playwright.

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti
import fs from "node:fs";
import vm from "node:vm";

const iBase = process.argv.indexOf("--base");
let effettiBlocco = 0; // messaggi di console causati dalle risorse bloccate
const BASE = (iBase !== -1 ? process.argv[iBase + 1] : "https://www.viaggioperdue.com").replace(/\/$/, "");
const PARALLELE = 4;
const UA = "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36";

/* dati locali, come gli altri script: dati.js crea T42, gli altri lo estendono */
const sandbox = {}; sandbox.window = sandbox;
const contestoVm = vm.createContext(sandbox);
function esegui(file) { return new vm.Script(fs.readFileSync(file, "utf8") + "\n;(T42);", { filename: file }).runInContext(contestoVm); }
const T42 = esegui("dati.js"); sandbox.T42 = T42;
esegui("storie.js"); esegui("itinerari.js"); esegui("escape.js");

const pagine = [
  "index.html", "guida.html", "hotel.html", "itinerari.html", "escape-elenco.html", "in-movimento.html", "mappa.html",
  "racconto.html", "manifesto.html", "chisiamo.html",
  ...(T42.categorie || []).map((c) => "categoria.html?c=" + encodeURIComponent(c.id)),
  ...Object.keys(T42.storie || {}).map((k) => "storia.html?s=" + encodeURIComponent(k)),
  ...Object.keys(T42.itinerari || {}).map((k) => "itinerario.html?i=" + encodeURIComponent(k)),
  ...Object.keys(T42.escape || {}).map((k) => "escape.html?e=" + encodeURIComponent(k)),
];

const hostSito = new URL(BASE).host;
/* nostri: il sito e le immagini su Cloudinary; tutto il resto è di terze parti */
function diTerzi(url) {
  try { const h = new URL(url).host; return h !== hostSito && h !== "res.cloudinary.com"; } catch (e) { return false; }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

async function visita(browser, percorso) {
  const contesto = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, userAgent: UA, isMobile: true, hasTouch: true });
  await contesto.addInitScript(() => { try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {} });
  const pagina = await contesto.newPage();
  const problemi = [];
  await pagina.route("**/*", async (route) => {
    if (bloccato(route.request().url())) return route.fallback(); // al blocco (iubenda, statistiche), non in rete
    const req = route.request();
    if (req.resourceType() !== "image") return route.continue();
    const h = await req.allHeaders();
    const accept = (h["accept"] || "").split(",").map((x) => x.trim()).filter((x) => !/^image\/jxl/.test(x)).join(",");
    return route.continue({ headers: { ...h, accept } });
  });
  pagina.on("response", (r) => { if (r.status() >= 400) problemi.push({ tipo: "risposta " + r.status(), url: r.url(), terzi: diTerzi(r.url()) }); });
  pagina.on("requestfailed", (r) => {
    const t = (r.failure() || {}).errorText || "";
    if (/ERR_ABORTED/.test(t)) return; // richieste annullate dal browser (navigazione, preload non usato)
    problemi.push({ tipo: "richiesta fallita " + t, url: r.url(), terzi: diTerzi(r.url()) });
  });
  pagina.on("console", (m) => {
    if (m.type() !== "error") return;
    const loc = (m.location() || {}).url || "";
    /* «Failed to load resource» ripete una risposta già registrata sopra */
    if (/^Failed to load resource/.test(m.text())) return;
    /* effetto del blocco stesso: una risorsa bloccata servita vuota (es. il
       beacon di Cloudflare con l'attributo integrity) non è un problema da
       contare; si riporta solo il numero */
    if ((m.text().match(/https?:\/\/[^\s'"]+/g) || []).some(bloccato)) { effettiBlocco++; return; }
    problemi.push({ tipo: "console", url: loc, testo: m.text().slice(0, 200), terzi: diTerzi(loc) || /cloudflareinsights|iubenda/.test(m.text()) });
  });
  pagina.on("pageerror", (e) => problemi.push({ tipo: "errore di pagina", url: percorso, testo: e.message.slice(0, 200), terzi: false }));
  try {
    await pagina.goto(BASE + "/" + percorso, { waitUntil: "load", timeout: 60000 });
    await pagina.waitForFunction(() => document.body && document.body.classList.contains("pronto"), null, { timeout: 20000 }).catch(() => {});
    /* fino in fondo, a passi, per far partire le immagini differite */
    for (let i = 0; i < 80; i++) {
      const fine = await pagina.evaluate(() => { window.scrollBy(0, Math.round(innerHeight * 0.8)); return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; });
      await pagina.waitForTimeout(120);
      if (fine) break;
    }
    await pagina.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await pagina.waitForTimeout(800);
  } catch (e) {
    problemi.push({ tipo: "pagina non caricata", url: BASE + "/" + percorso, testo: e.message.split("\n")[0], terzi: false });
  }
  await contesto.close();
  return problemi;
}

(async function main() {
  const inizio = Date.now();
  console.log(`Base: ${BASE} | pagine: ${pagine.length} | profilo telefono 412×823, dpr 1,75, Accept immagini senza image/jxl`);
  const browser = await avviaBrowser();
  const risultati = [];
  let prossima = 0;
  async function lavoratore() {
    while (prossima < pagine.length) {
      const p = pagine[prossima++];
      risultati.push({ pagina: p, problemi: await visita(browser, p) });
    }
  }
  await Promise.all(Array.from({ length: PARALLELE }, lavoratore));
  await browser.close();

  const nostri = [], terzi = [];
  for (const r of risultati) for (const pr of r.problemi) (pr.terzi ? terzi : nostri).push({ pagina: r.pagina, ...pr });
  const durata = ((Date.now() - inizio) / 1000).toFixed(0);

  function stampa(elenco) {
    /* raggruppa lo stesso problema su più pagine */
    const gruppi = {};
    /* per gli errori di console l'indirizzo è quello della pagina: si raggruppa per testo */
    for (const x of elenco) { const k = x.tipo + (x.tipo === "console" ? "" : " | " + x.url) + (x.testo ? " | " + x.testo : ""); (gruppi[k] ||= []).push(x.pagina); }
    for (const [k, p] of Object.entries(gruppi)) console.log(`  ${k}\n      su ${p.length} pagin${p.length === 1 ? "a" : "e"}: ${p.slice(0, 6).join(", ")}${p.length > 6 ? ", …" : ""}`);
  }
  console.log(`\nPagine visitate: ${risultati.length} | durata: ${durata} s`);
  console.log(`\nProblemi del sito (risposte >= 400, richieste fallite, errori di console e di pagina): ${nostri.length}`);
  stampa(nostri);
  console.log(`\nProblemi di terze parti (non fanno fallire il test): ${terzi.length}`);
  stampa(terzi);
  console.log(`\nMessaggi di console dovuti alle risorse bloccate (iubenda, statistiche), non contati: ${effettiBlocco}`);
  const iubendaInRete = rapportoIubenda();
  process.exit((nostri.length) || iubendaInRete ? 1 : 0);
})();
