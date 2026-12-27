// Overlay di benvenuto e banner dei cookie di iubenda, sulla home.
// L'overlay deve comparire solo quando il banner dei cookie è chiuso, così sui
// telefoni non si coprono a vicenda. Prove, ognuna in un contesto nuovo:
//  1. sei profili (360×800, 390×844, 412×915, 412×823, 360×640, desktop
//     1350×940): con il banner aperto l'overlay non c'è, anche dopo 5 s; dopo
//     «Rifiuta tutto» compare (ms dal clic) con i due pulsanti scoperti (0 px);
//  2. «Accetta tutto» (412×823): come sopra;
//  3. visitatore di ritorno (vpd-benvenuto-visto nel localStorage): nessun overlay;
//  4. scelta sui cookie già fatta (cookie di iubenda presente) ma benvenuto mai
//     chiuso: overlay subito, senza banner;
//  5. iubenda bloccato (richieste annullate): overlay subito.
// Uso: node .github/scripts/test-benvenuto.mjs [--base https://www.viaggioperdue.com]
// Si lancia a mano; esce con 1 se una prova fallisce. Le statistiche di Cloudflare
// (cloudflareinsights.com, /cdn-cgi/rum) sono bloccate da blocca-statistiche.mjs;
// iubenda no, perché è ciò che si prova. Node, ES module, Playwright.

import { chromium } from "playwright";
import { rapportoStatistiche, bloccato } from "./blocca-statistiche.mjs"; // statistiche Cloudflare servite vuote; iubenda resta vero

const iBase = process.argv.indexOf("--base");
const BASE = (iBase !== -1 ? process.argv[iBase + 1] : "https://www.viaggioperdue.com").replace(/\/$/, "");
const UA = "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36";
const tel = (w, h, dpr) => ({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, userAgent: UA, isMobile: true, hasTouch: true });
const PROFILI = { "360×800": tel(360, 800, 3), "390×844": tel(390, 844, 3), "412×915": tel(412, 915, 2.625), "412×823": tel(412, 823, 1.75), "360×640": tel(360, 640, 2), "desktop 1350×940": { viewport: { width: 1350, height: 940 } } };
const SUBITO_MS = 1500; // «subito»: overlay visibile entro questo tempo dal load
const DOPO_SCELTA_MS = 1500; // dopo il clic sul banner

let ok = 0, ko = 0;
function verifica(nome, cond, dettaglio) {
  if (cond) { ok++; console.log("  OK   " + nome + (dettaglio ? " | " + dettaglio : "")); }
  else { ko++; console.log("  FAIL " + nome + (dettaglio ? " | " + dettaglio : "")); }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}
async function senzaJxl(pagina) {
  await pagina.route("**/*", async (route) => {
    const req = route.request();
    if (bloccato(req.url())) return route.fallback(); // al blocco delle statistiche, non in rete
    if (req.resourceType() !== "image") return route.continue();
    const h = await req.allHeaders();
    return route.continue({ headers: { ...h, accept: (h.accept || "").split(",").filter((x) => !/jxl/.test(x)).join(",") } });
  });
}
const url = () => BASE + "/index.html?nc=" + Date.now() + Math.random().toString(36).slice(2, 6);

/* stato visibile dell'overlay e dei pulsanti, letto nella pagina */
function leggiStato(pagina) {
  return pagina.evaluate(() => {
    const mod = document.querySelector("#benvenuto-overlay .conc-modale");
    const vis = mod ? (() => { const cs = getComputedStyle(mod); const r = mod.getBoundingClientRect(); return cs.display !== "none" && cs.visibility !== "hidden" && r.height > 0; })() : false;
    const cop = {};
    for (const id of ["benvenuto-esplora", "benvenuto-apri"]) {
      const el = document.getElementById(id); if (!el) { cop[id] = null; continue; }
      const q = el.getBoundingClientRect(); let n = 0;
      for (let y = Math.ceil(q.top); y < q.bottom; y++) { const e = document.elementFromPoint(q.left + q.width / 2, y); if (!e || !el.contains(e)) n++; }
      cop[id] = n;
    }
    const ban = document.getElementById("iubenda-cs-banner");
    return { overlay: vis, banner: !!(ban && ban.classList.contains("iubenda-cs-visible")), cop };
  });
}
async function aspettaOverlay(pagina, massimo) {
  const t0 = Date.now();
  const visto = await pagina.waitForSelector("#benvenuto-overlay .conc-modale", { state: "visible", timeout: massimo }).then(() => true).catch(() => false);
  return visto ? Date.now() - t0 : null;
}

async function provaScelta(browser, nomeProfilo, profilo, scelta) {
  const sel = scelta === "Rifiuta tutto" ? ".iubenda-cs-reject-btn" : ".iubenda-cs-accept-btn";
  const c = await browser.newContext(profilo); const p = await c.newPage(); await senzaJxl(p);
  await p.goto(url(), { waitUntil: "load", timeout: 60000 });
  const banner = await p.waitForSelector("#iubenda-cs-banner.iubenda-cs-visible", { timeout: 15000 }).then(() => true).catch(() => false);
  verifica(`${nomeProfilo}: il banner dei cookie compare`, banner);
  if (banner) {
    await p.waitForTimeout(5000);
    const s1 = await leggiStato(p);
    verifica(`${nomeProfilo}: con il banner aperto da 5 s l'overlay non c'è`, !s1.overlay, `banner aperto ${s1.banner}`);
    const t0 = Date.now();
    await p.click("#iubenda-cs-banner " + sel);
    const ms = await aspettaOverlay(p, 8000);
    const dopo = ms == null ? null : Date.now() - t0;
    verifica(`${nomeProfilo}: dopo «${scelta}» l'overlay compare entro ${DOPO_SCELTA_MS} ms`, dopo != null && dopo <= DOPO_SCELTA_MS, dopo == null ? "non comparso" : dopo + " ms dal clic");
    if (dopo != null) {
      await p.waitForTimeout(400);
      const s2 = await leggiStato(p);
      verifica(`${nomeProfilo}: pulsanti scoperti (0 px)`, s2.cop["benvenuto-esplora"] === 0 && s2.cop["benvenuto-apri"] === 0, `Esplora ${s2.cop["benvenuto-esplora"]} px, Apri ${s2.cop["benvenuto-apri"]} px coperti`);
    }
  }
  await c.close();
}

(async function main() {
  const inizio = Date.now();
  console.log(`Base: ${BASE}`);
  const browser = await avviaBrowser();

  console.log("\n1. banner aperto, poi «Rifiuta tutto», sei profili");
  for (const [nome, prof] of Object.entries(PROFILI)) await provaScelta(browser, nome, prof, "Rifiuta tutto");

  console.log("\n2. «Accetta tutto», 412×823");
  await provaScelta(browser, "412×823", PROFILI["412×823"], "Accetta tutto");

  console.log("\n3. visitatore di ritorno (benvenuto già chiuso)");
  {
    const c = await browser.newContext(PROFILI["412×823"]);
    await c.addInitScript(() => { try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {} });
    const p = await c.newPage(); await senzaJxl(p);
    await p.goto(url(), { waitUntil: "load", timeout: 60000 });
    await p.waitForSelector("#iubenda-cs-banner.iubenda-cs-visible", { timeout: 15000 }).catch(() => {});
    const r = p.$("#iubenda-cs-banner .iubenda-cs-reject-btn"); if (await r) await p.click("#iubenda-cs-banner .iubenda-cs-reject-btn").catch(() => {});
    await p.waitForTimeout(5000);
    const nelDom = await p.evaluate(() => !!document.getElementById("benvenuto-overlay"));
    verifica("visitatore di ritorno: nessun overlay (anche dopo la scelta sui cookie e 5 s)", !nelDom);
    await c.close();
  }

  console.log("\n4. scelta sui cookie già fatta, benvenuto mai chiuso");
  {
    const c = await browser.newContext(PROFILI["412×823"]);
    const p = await c.newPage(); await senzaJxl(p);
    await p.goto(url(), { waitUntil: "load", timeout: 60000 });
    const banner = await p.waitForSelector("#iubenda-cs-banner.iubenda-cs-visible", { timeout: 15000 }).then(() => true).catch(() => false);
    if (banner) { await p.click("#iubenda-cs-banner .iubenda-cs-reject-btn"); await p.waitForTimeout(1000); }
    const cookie = (await c.cookies()).some((k) => /^_iub_cs-/.test(k.name));
    verifica("dopo la scelta c'è il cookie di iubenda", cookie);
    const p2 = await c.newPage(); await senzaJxl(p2);
    await p2.goto(url(), { waitUntil: "load", timeout: 60000 });
    const ms = await aspettaOverlay(p2, 8000);
    const s = await leggiStato(p2);
    verifica(`seconda pagina: overlay entro ${SUBITO_MS} ms dal load, senza banner`, ms != null && ms <= SUBITO_MS && !s.banner, ms == null ? "non comparso" : ms + " ms dal load, banner " + s.banner);
    await c.close();
  }

  console.log("\n5. iubenda bloccato");
  {
    const c = await browser.newContext(PROFILI["412×823"]);
    const p = await c.newPage(); await senzaJxl(p);
    await p.route(/iubenda\.com/, (r) => r.abort());
    await p.goto(url(), { waitUntil: "load", timeout: 60000 });
    const ms = await aspettaOverlay(p, 8000);
    const s = ms != null ? await leggiStato(p) : null;
    verifica(`iubenda bloccato: overlay entro ${SUBITO_MS} ms dal load, pulsanti scoperti`, ms != null && ms <= SUBITO_MS && s.cop["benvenuto-esplora"] === 0 && s.cop["benvenuto-apri"] === 0, ms == null ? "non comparso" : ms + " ms dal load");
    await c.close();
  }

  await browser.close();
  console.log(`\nAsserzioni: ${ok + ko} | OK: ${ok} | FAIL: ${ko} | durata ${((Date.now() - inizio) / 1000).toFixed(0)} s`);
  const statisticheInRete = rapportoStatistiche();
  process.exit(ko || statisticheInRete ? 1 : 0);
})();
