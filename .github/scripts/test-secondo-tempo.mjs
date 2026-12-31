// Test del caricamento in due tempi di guida.js e hotel.js in itinerario.html
// ed escape.html (e del concierge che li carica al volo in itinerari.html).
// Confronta la versione modificata con una copia di riferimento (baseline,
// per esempio un git worktree del commit precedente), servite entrambe da
// node .github/scripts/server-gzip.mjs <cartella> <porta>.
// Uso: node .github/scripts/test-secondo-tempo.mjs [http://localhost:<nuovo>] [http://localhost:<baseline>]
// Node, ES module, Playwright.

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti

const NUOVO = process.argv[2] || "http://localhost:8302";
const BASE = process.argv[3] || "http://localhost:8301";
let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

const DATI = /\/(guida|hotel)\.js(\?|$)/;

/* opzioni: reducedMotion, blocca (abort di guida/hotel), ritardo (ms su guida/hotel) */
async function nuovaPagina(browser, opzioni = {}) {
  const contesto = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    isMobile: true,
    hasTouch: true,
    reducedMotion: opzioni.reducedMotion ? "reduce" : "no-preference",
  });
  await contesto.addInitScript(() => {
    try { localStorage.setItem("vpd-benvenuto-visto", "1"); } catch (e) {}
  });
  const pagina = await contesto.newPage();
  const errori = [];
  const richieste = { guida: 0, hotel: 0 };
  pagina.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const t = msg.text();
    if (/cloudflareinsights\.com|iubenda/.test(t)) return;
    /* «Failed to load resource: net::ERR_FAILED» viene dal beacon di Cloudflare
       (cloudflareinsights.com/cdn-cgi/rum), uguale nella baseline; con i file
       bloccati è anche il messaggio di guida.js/hotel.js */
    if (/^Failed to load resource: net::ERR_FAILED$/.test(t)) return;
    if (opzioni.attesi && opzioni.attesi.test(t)) return;
    errori.push(t);
  });
  pagina.on("pageerror", (err) => { errori.push("pageerror: " + err.message); });
  pagina.on("request", (req) => {
    const m = req.url().match(DATI);
    if (m) richieste[m[1]]++;
  });
  /* gli script di iubenda arrivano vuoti dal blocco comune (blocca-iubenda.mjs) */
  if (opzioni.blocca) await pagina.route(DATI, (route) => route.abort());
  else if (opzioni.ritardo) {
    await pagina.route(DATI, async (route) => {
      await new Promise((r) => setTimeout(r, opzioni.ritardo));
      await route.continue();
    });
  }
  return { contesto, pagina, errori, richieste };
}

/* NB: guida.js e hotel.js, inseriti prima del load, ritardano l'evento load:
   nei casi con i file in ritardo si attende solo il DOMContentLoaded */
async function attendiFine(pagina, nuovo) {
  await pagina.waitForFunction(() => document.body.classList.contains("pronto"), null, { timeout: 20000 });
  if (nuovo) await pagina.waitForFunction(() => document.body.classList.contains("completa"), null, { timeout: 40000 });
  await pagina.waitForTimeout(150);
}

function htmlMain(pagina, togliStile) {
  return pagina.evaluate((togli) => {
    const main = document.querySelector("main").cloneNode(true);
    if (togli) main.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
    const sezioni = Array.from(main.querySelectorAll("[id]")).map((el) => el.id + ":" + el.children.length);
    return { html: main.innerHTML, sezioni: sezioni.join(",") };
  }, togliStile);
}

function primaDifferenza(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return "pos " + i + "\n   baseline: …" + a.slice(Math.max(0, i - 80), i + 120) + "…\n   nuovo:    …" + b.slice(Math.max(0, i - 80), i + 120) + "…";
}

async function scorriInFondo(pagina, giri = 2) {
  for (let giro = 0; giro < giri; giro++) {
    const altezza = await pagina.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= altezza; y += 600) {
      await pagina.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
      await pagina.waitForTimeout(60);
    }
  }
  await pagina.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await pagina.waitForTimeout(1600);
}

function statoAnimati(pagina) {
  return pagina.evaluate(() => Array.from(document.querySelectorAll("main .rp, main .anima")).map((el) => {
    const cs = getComputedStyle(el);
    return Math.round(parseFloat(cs.opacity) * 100) / 100 + "|" + (cs.transform === "none" || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(cs.transform) ? "none" : cs.transform);
  }));
}

function cimaSezione(pagina, id) {
  return pagina.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
}

(async function main() {
  console.log("Nuovo: " + NUOVO + "  |  Baseline: " + BASE);
  const browser = await avviaBrowser();

  /* elenco delle chiavi */
  const { contesto: c0, pagina: p0 } = await nuovaPagina(browser);
  await p0.goto(NUOVO + "/itinerari.html");
  const chiavi = await p0.evaluate(() => ({ i: Object.keys(T42.itinerari), e: Object.keys(T42.escape || {}) }));
  if (!chiavi.e.length) {
    await p0.goto(NUOVO + "/escape-elenco.html");
    chiavi.e = await p0.evaluate(() => Object.keys(T42.escape));
  }
  await c0.close();
  const pagine = chiavi.i.map((k) => "itinerario.html?i=" + k).concat(chiavi.e.map((k) => "escape.html?e=" + k));
  console.log("Itinerari: " + chiavi.i.length + ", escape: " + chiavi.e.length);
  verifica("13 itinerari e 10 escape", chiavi.i.length === 13 && chiavi.e.length === 10, chiavi.i.length + "/" + chiavi.e.length);

  /* 1) HTML finale di <main> identico (senza animazioni), errori, richieste */
  let uguali = 0, ugualiAnim = 0, animUguali = 0;
  for (const percorso of pagine) {
    const rif = await nuovaPagina(browser, { reducedMotion: true });
    await rif.pagina.goto(BASE + "/" + percorso);
    await attendiFine(rif.pagina, false);
    const a = await htmlMain(rif.pagina, false);
    await rif.contesto.close();

    const nu = await nuovaPagina(browser, { reducedMotion: true });
    await nu.pagina.goto(NUOVO + "/" + percorso);
    await attendiFine(nu.pagina, true);
    const b = await htmlMain(nu.pagina, false);
    await nu.pagina.waitForTimeout(300);
    const r = nu.richieste;
    await nu.contesto.close();

    const stesso = a.html === b.html && a.sezioni === b.sezioni;
    if (stesso) uguali++;
    verifica(percorso + ": <main> identico alla baseline (" + a.html.length + " caratteri)", stesso, stesso ? "" : primaDifferenza(a.html, b.html));
    verifica(percorso + ": sezioni presenti come nella baseline", a.sezioni === b.sezioni, a.sezioni + " ≠ " + b.sezioni);
    verifica(percorso + ": zero errori di console e di pagina", rif.errori.length === 0 && nu.errori.length === 0, rif.errori.concat(nu.errori).join(" / "));
    verifica(percorso + ": al più una richiesta per guida.js e hotel.js", r.guida <= 1 && r.hotel <= 1, JSON.stringify(r));
  }
  console.log("HTML di <main> identico: " + uguali + "/" + pagine.length);

  /* 2) con le animazioni: scorrere in fondo, stato finale degli elementi animati */
  for (const percorso of pagine) {
    const rif = await nuovaPagina(browser);
    await rif.pagina.goto(BASE + "/" + percorso);
    await attendiFine(rif.pagina, false);
    await rif.pagina.waitForTimeout(3200); // il timeout di sicurezza di scroll-itinerario.js
    await scorriInFondo(rif.pagina);
    const sa = await statoAnimati(rif.pagina);
    const ha = await htmlMain(rif.pagina, true);
    await rif.contesto.close();

    const nu = await nuovaPagina(browser);
    await nu.pagina.goto(NUOVO + "/" + percorso);
    await attendiFine(nu.pagina, true);
    await nu.pagina.waitForTimeout(3200);
    await scorriInFondo(nu.pagina);
    const sb = await statoAnimati(nu.pagina);
    const hb = await htmlMain(nu.pagina, true);
    await nu.contesto.close();

    const visibili = sb.filter((s) => s === "1|none").length;
    if (JSON.stringify(sa) === JSON.stringify(sb)) animUguali++;
    if (ha.html === hb.html) ugualiAnim++;
    verifica(percorso + ": animati in fondo come nella baseline (" + visibili + "/" + sb.length + " visibili)", JSON.stringify(sa) === JSON.stringify(sb),
      "baseline " + sa.filter((s) => s === "1|none").length + "/" + sa.length + ", nuovo " + visibili + "/" + sb.length);
    verifica(percorso + ": tutti gli animati arrivati allo stato finale", visibili === sb.length, sb.filter((s) => s !== "1|none").slice(0, 3).join(" "));
    verifica(percorso + ": <main> con animazioni identico (stili inline esclusi)", ha.html === hb.html, ha.html === hb.html ? "" : primaDifferenza(ha.html, hb.html));
    verifica(percorso + ": zero errori con le animazioni", rif.errori.length === 0 && nu.errori.length === 0, rif.errori.concat(nu.errori).join(" / "));
  }
  console.log("Animati identici: " + animUguali + "/" + pagine.length + "  |  <main> identico con animazioni: " + ugualiAnim + "/" + pagine.length);

  /* 3) scorrere prima che arrivino i dati (file in ritardo di 20 s) */
  for (const percorso of ["itinerario.html?i=islay-jura", "escape.html?e=alghero"]) {
    const nu = await nuovaPagina(browser, { ritardo: 20000 });
    await nu.pagina.goto(NUOVO + "/" + percorso, { waitUntil: "domcontentloaded" });
    await nu.pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    await scorriInFondo(nu.pagina, 1);
    const primaCompleta = await nu.pagina.evaluate(() => document.body.classList.contains("completa"));
    await attendiFine(nu.pagina, true);
    await nu.pagina.waitForTimeout(3200);
    await scorriInFondo(nu.pagina);
    const sb = await statoAnimati(nu.pagina);
    const visibili = sb.filter((s) => s === "1|none").length;
    verifica(percorso + " (dati in ritardo): scorso in fondo prima di «completa»", !primaCompleta);
    verifica(percorso + " (dati in ritardo): animati tutti visibili dopo «completa»", visibili === sb.length, visibili + "/" + sb.length);
    verifica(percorso + " (dati in ritardo): zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    await nu.contesto.close();
  }

  /* 4) salto con #hash */
  {
    const rif = await nuovaPagina(browser);
    await rif.pagina.goto(BASE + "/itinerario.html?i=creta#itinerario-dormire");
    await attendiFine(rif.pagina, false);
    await rif.pagina.waitForLoadState("load");
    await rif.pagina.waitForTimeout(2500); // il salto al frammento è animato (scroll-behavior: smooth)
    const cimaRif = await cimaSezione(rif.pagina, "itinerario-dormire");
    await rif.contesto.close();
    for (const ritardo of [0, 2500]) {
      const nu = await nuovaPagina(browser, { ritardo });
      await nu.pagina.goto(NUOVO + "/itinerario.html?i=creta#itinerario-dormire");
      await attendiFine(nu.pagina, true);
      await nu.pagina.waitForLoadState("load");
      await nu.pagina.waitForTimeout(2500);
      const cima = await cimaSezione(nu.pagina, "itinerario-dormire");
      verifica("creta#itinerario-dormire (dati in ritardo " + ritardo + " ms): sezione in vista dopo «completa» (cima " + cima + " px, baseline " + cimaRif + ")",
        Math.abs(cima) <= 20, "cima " + cima + ", baseline " + cimaRif);
      verifica("creta#itinerario-dormire (ritardo " + ritardo + "): zero errori", nu.errori.length === 0, nu.errori.join(" / "));
      await nu.contesto.close();
    }
  }

  /* 4b) salto con #hash per ogni ritardo di «completa»: la sezione resta in
     cima (±5 px) subito, a 500 ms e a 2 s; il caso grave era il ritardo che fa
     arrivare «completa» mentre lo scorrimento animato verso l'#hash è in corso */
  for (const [percorso, id] of [["itinerario.html?i=creta", "itinerario-dormire"], ["itinerario.html?i=creta", "itinerario-tavola"], ["escape.html?e=alghero", "escape-giornate"]]) {
    for (const ritardo of [0, 500, 1000, 1500, 2500, 4000]) {
      const nu = await nuovaPagina(browser, { ritardo });
      await nu.pagina.goto(NUOVO + "/" + percorso + "#" + id, { waitUntil: "domcontentloaded" });
      await nu.pagina.waitForFunction(() => document.body.classList.contains("completa"), null, { timeout: 40000, polling: 50 });
      const t0 = await nu.pagina.evaluate(() => performance.now());
      const cime = [await cimaSezione(nu.pagina, id)];
      for (const dopo of [500, 2000]) {
        await nu.pagina.waitForFunction((t) => performance.now() >= t, t0 + dopo, { polling: 20 });
        cime.push(await cimaSezione(nu.pagina, id));
      }
      verifica(percorso + "#" + id + " (dati in ritardo " + ritardo + " ms): in cima a «completa», +500 ms, +2 s (" + cime.join(", ") + " px)",
        cime.every((c) => Math.abs(c) <= 5), cime.join(", "));
      verifica(percorso + "#" + id + " (ritardo " + ritardo + "): zero errori", nu.errori.length === 0, nu.errori.join(" / "));
      await nu.contesto.close();
    }
  }

  /* 4c) chi legge scorre prima di «completa»: la pagina non viene riportata all'#hash */
  for (const [percorso, id] of [["itinerario.html?i=creta", "itinerario-dormire"], ["escape.html?e=alghero", "escape-giornate"]]) {
    const nu = await nuovaPagina(browser, { ritardo: 8000 });
    await nu.pagina.goto(NUOVO + "/" + percorso + "#" + id, { waitUntil: "domcontentloaded" });
    await nu.pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    await nu.pagina.waitForTimeout(1800); // il salto animato verso l'#hash è finito
    await nu.pagina.mouse.move(200, 400);
    await nu.pagina.mouse.wheel(0, -1500);
    await nu.pagina.waitForTimeout(1500);
    const primaCompleta = await nu.pagina.evaluate(() => document.body.classList.contains("completa"));
    const cimaPrima = await cimaSezione(nu.pagina, id);
    await nu.pagina.waitForFunction(() => document.body.classList.contains("completa"), null, { timeout: 40000 });
    await nu.pagina.waitForTimeout(2000);
    const cimaDopo = await cimaSezione(nu.pagina, id);
    verifica(percorso + "#" + id + ": scorso dall'utente prima di «completa» (cima " + cimaPrima + " px), dopo «completa» non riportato all'#hash (cima " + cimaDopo + " px)",
      !primaCompleta && cimaPrima > 300 && cimaDopo > 300, "completa=" + primaCompleta + ", prima " + cimaPrima + ", dopo " + cimaDopo);
    verifica(percorso + "#" + id + ": scorso dall'utente, zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    await nu.contesto.close();
  }

  /* 4d) interazione durante i 3 s di correzione (dati in ritardo di 500 ms):
     rotellina, PageDown o tocco con scorrimento entro 300 ms da «completa» →
     dopo 2 s la pagina NON è riportata all'#hash; clic su una voce del menu →
     la pagina va alla nuova sezione e ci resta (±5 px) */
  for (const [percorso, id] of [["itinerario.html?i=creta", "itinerario-dormire"], ["escape.html?e=alghero", "escape-giornate"]]) {
    for (const gesto of ["rotellina", "PageDown", "tocco"]) {
      const nu = await nuovaPagina(browser, { ritardo: 500 });
      const cdp = gesto === "tocco" ? await nu.contesto.newCDPSession(nu.pagina) : null;
      /* istante del primo gesto, registrato dalla pagina (dopo l'armamento a «completa») */
      await nu.pagina.addInitScript(() => {
        window.__primoGesto = null; window.__armato = false;
        ["wheel", "keydown", "touchstart"].forEach((t) => addEventListener(t, () => { if (window.__armato && window.__primoGesto == null) window.__primoGesto = performance.now(); }, { capture: true, passive: true }));
      });
      await nu.pagina.goto(NUOVO + "/" + percorso + "#" + id, { waitUntil: "domcontentloaded" });
      await nu.pagina.waitForFunction(() => document.body.classList.contains("completa"), null, { timeout: 40000, polling: 20 });
      const t0 = await nu.pagina.evaluate(() => { window.__armato = true; return performance.now(); });
      if (gesto === "rotellina") { await nu.pagina.mouse.move(200, 400); await nu.pagina.mouse.wheel(0, 900); }
      else if (gesto === "PageDown") await nu.pagina.keyboard.press("PageDown");
      else await cdp.send("Input.synthesizeScrollGesture", { x: 200, y: 600, yDistance: -900, gestureSourceType: "touch", speed: 3000 });
      await nu.pagina.waitForTimeout(2000);
      /* letto dopo l'attesa: mouse.wheel di Playwright torna prima che l'evento arrivi alla pagina */
      const entro = Math.round(await nu.pagina.evaluate((t) => (window.__primoGesto == null ? NaN : window.__primoGesto - t), t0));
      const cima = await cimaSezione(nu.pagina, id);
      verifica(percorso + "#" + id + ": " + gesto + " " + entro + " ms dopo «completa», dopo 2 s non riportato all'#hash (cima " + cima + " px)",
        entro <= 300 && Math.abs(cima) > 100, "gesto a " + entro + " ms, cima " + cima);
      verifica(percorso + "#" + id + ": " + gesto + ", zero errori", nu.errori.length === 0, nu.errori.join(" / "));
      await nu.contesto.close();
    }
  }
  {
    /* il menu è in cima alla pagina, fuori schermo: il tocco sulla voce si
       simula sul link (pointerdown + click), senza scorrere prima */
    const nu = await nuovaPagina(browser, { ritardo: 500 });
    await nu.pagina.goto(NUOVO + "/itinerario.html?i=creta#itinerario-dormire", { waitUntil: "domcontentloaded" });
    await nu.pagina.waitForFunction(() => document.body.classList.contains("completa"), null, { timeout: 40000, polling: 20 });
    await nu.pagina.waitForTimeout(300);
    await nu.pagina.evaluate(() => {
      const a = document.querySelector('nav.itin-jump a[href="#itinerario-giorni"]');
      a.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      a.click();
    });
    const cime = [];
    for (const dopo of [2500, 4000]) {
      await nu.pagina.waitForTimeout(dopo - (cime.length ? 2500 : 0));
      cime.push(await cimaSezione(nu.pagina, "itinerario-giorni"));
    }
    verifica("creta#itinerario-dormire: clic su «I giorni» durante la correzione → la pagina va a #itinerario-giorni e ci resta (" + cime.join(", ") + " px)",
      cime.every((c) => Math.abs(c) <= 5), cime.join(", "));
    verifica("creta: clic sul menu durante la correzione, zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    await nu.contesto.close();
  }

  /* 5) voci di nav.itin-jump cliccate prima e dopo «completa» */
  for (const chiave of ["islay-jura", "creta"]) {
    const nu = await nuovaPagina(browser, { ritardo: 4000 });
    await nu.pagina.goto(NUOVO + "/itinerario.html?i=" + chiave, { waitUntil: "domcontentloaded" });
    await nu.pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    await nu.pagina.waitForTimeout(300);
    const voci = await nu.pagina.evaluate(() => Array.from(document.querySelectorAll("nav.itin-jump a")).map((a) => a.getAttribute("href").slice(1)));
    const primaVoce = voci.includes("itinerario-dormire") ? "itinerario-dormire" : voci[voci.length - 1];
    await nu.pagina.click('nav.itin-jump a[href="#' + primaVoce + '"]');
    await nu.pagina.waitForTimeout(1400);
    const giaCompleta = await nu.pagina.evaluate(() => document.body.classList.contains("completa"));
    const cimaPrima = await cimaSezione(nu.pagina, primaVoce);
    verifica(chiave + ": clic su #" + primaVoce + " prima di «completa»: sezione in vista (cima " + cimaPrima + ")", !giaCompleta && cimaPrima >= -5 && cimaPrima < 120, "completa=" + giaCompleta + ", cima " + cimaPrima);
    await attendiFine(nu.pagina, true);
    await nu.pagina.waitForTimeout(600);
    const cimaDopo = await cimaSezione(nu.pagina, primaVoce);
    verifica(chiave + ": #" + primaVoce + " resta in vista dopo l'arricchimento (cima " + cimaPrima + " → " + cimaDopo + ")", cimaDopo >= -5 && cimaDopo < 120, "prima " + cimaPrima + ", dopo " + cimaDopo);
    for (const id of voci) {
      await nu.pagina.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await nu.pagina.waitForTimeout(200);
      await nu.pagina.click('nav.itin-jump a[href="#' + id + '"]');
      await nu.pagina.waitForTimeout(1600);
      const cima = await cimaSezione(nu.pagina, id);
      const fondo = await nu.pagina.evaluate(() => Math.abs(window.scrollY + window.innerHeight - document.documentElement.scrollHeight) < 2);
      verifica(chiave + ": clic su #" + id + " dopo «completa»: sezione in vista (cima " + cima + ")", (cima >= -5 && cima < 120) || (fondo && cima < 823), "cima " + cima);
    }
    verifica(chiave + ": nav, zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    verifica(chiave + ": nav, una richiesta per file", nu.richieste.guida <= 1 && nu.richieste.hotel <= 1, JSON.stringify(nu.richieste));
    await nu.contesto.close();
  }

  /* 6) guida.js e hotel.js bloccati */
  for (const percorso of ["itinerario.html?i=islay-jura", "itinerario.html?i=creta", "escape.html?e=alghero"]) {
    const nu = await nuovaPagina(browser, { blocca: true, attesi: /\[Concierge\] Error: Impossibile caricare/ });
    const nonGestiti = [];
    nu.pagina.on("pageerror", (e) => nonGestiti.push(e.message));
    await nu.pagina.goto(NUOVO + "/" + percorso);
    await nu.pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    await nu.pagina.waitForLoadState("load");
    await nu.pagina.waitForTimeout(2500);
    const stato = await nu.pagina.evaluate(() => ({
      completa: document.body.classList.contains("completa"),
      mainVisibile: getComputedStyle(document.querySelector("main")).opacity === "1" && getComputedStyle(document.querySelector("main")).visibility !== "hidden",
      sezioni: Array.from(document.querySelectorAll("main section[id], main div[id]")).filter((el) => el.children.length).map((el) => el.id),
      chipRistoranti: document.querySelectorAll(".chip-ristorante").length,
      linkSito: Array.from(document.querySelectorAll(".itin-tac-voce a")).filter((a) => /Sito web/.test(a.textContent)).length,
      contatti: document.querySelectorAll("#itinerario-tavola .itin-tac-contatto").length,
      vociTavola: document.querySelectorAll("#itinerario-tavola .itin-tac-voce").length,
      vociDormire: document.querySelectorAll("#itinerario-dormire .itin-tac-voce").length,
      giorni: document.querySelectorAll("#itinerario-giorni .itin-giorno, #escape-giornate h3").length,
    }));
    console.log("    " + percorso + " con i file bloccati: " + JSON.stringify(stato));
    verifica(percorso + " bloccati: nessun errore non gestito", nonGestiti.length === 0 && nu.errori.length === 0, nonGestiti.concat(nu.errori).join(" / "));
    verifica(percorso + " bloccati: pagina visibile, niente «completa»", stato.mainVisibile && !stato.completa);
    verifica(percorso + " bloccati: giorni/giornate presenti nella forma base", stato.giorni > 0 && stato.linkSito === 0 && stato.contatti === 0);
    /* la pagina resta usabile: salto da nav e concierge */
    if (percorso.startsWith("itinerario")) {
      await nu.pagina.click('nav.itin-jump a[href="#itinerario-dormire"]');
      await nu.pagina.waitForTimeout(1400);
      const cima = await cimaSezione(nu.pagina, "itinerario-dormire");
      verifica(percorso + " bloccati: il salto a #itinerario-dormire funziona (cima " + cima + ")", cima >= -5 && cima < 120);
    }
    await nu.pagina.click("#conc-bottone");
    await nu.pagina.click('.conc-opzione[data-tipo="ristorante"]');
    await nu.pagina.waitForSelector(".conc-vuoto", { timeout: 5000 }).catch(() => {});
    const msg = await nu.pagina.evaluate(() => (document.querySelector(".conc-vuoto") || {}).textContent || "");
    verifica(percorso + " bloccati: il concierge dice che non riesce a caricare i dati", /Non riesco a caricare/.test(msg), msg);
    verifica(percorso + " bloccati: concierge senza errori non gestiti", nonGestiti.length === 0, nonGestiti.join(" / "));
    await nu.contesto.close();
  }

  /* 7) concierge in itinerari.html: ristorante e albergo */
  for (const tipo of ["ristorante", "albergo"]) {
    const nu = await nuovaPagina(browser);
    await nu.pagina.goto(NUOVO + "/itinerari.html");
    await nu.pagina.waitForLoadState("load");
    await nu.pagina.waitForTimeout(500);
    verifica("itinerari.html (" + tipo + "): guida.js e hotel.js non precaricati", nu.richieste.guida === 0 && nu.richieste.hotel === 0, JSON.stringify(nu.richieste));
    await nu.pagina.click("#conc-bottone");
    await nu.pagina.click('.conc-opzione[data-tipo="' + tipo + '"]');
    await nu.pagina.waitForSelector("#conc-regione", { timeout: 10000 });
    const regione = tipo === "ristorante" ? "Piemonte" : "Trentino-Alto Adige";
    const regioni = await nu.pagina.evaluate(() => Array.from(document.querySelectorAll("#conc-regione option")).map((o) => o.value).filter(Boolean));
    const scelta = regioni.includes(regione) ? regione : regioni[0];
    await nu.pagina.selectOption("#conc-regione", scelta);
    await nu.pagina.click("#conc-avanti-2");
    await nu.pagina.waitForSelector(".conc-opzione--simbolo");
    const simboli = await nu.pagina.evaluate(() => Array.from(document.querySelectorAll(".conc-opzione--simbolo")).map((b) => b.dataset.simbolo));
    const simbolo = simboli.find((s) => s !== "") ?? simboli[0];
    const primaDeiSuggerimenti = Object.assign({}, nu.richieste);
    await nu.pagina.click('.conc-opzione--simbolo[data-simbolo="' + simbolo + '"]');
    await nu.pagina.waitForSelector(".conc-card, .conc-vuoto");
    const esito = await nu.pagina.evaluate(([t, reg, sim]) => {
      const dati = t === "ristorante" ? window.GUIDA : window.HOTEL;
      const match = dati.filter((r) => r.regione === reg && (r.note || "").indexOf(sim) !== -1);
      const atteso = sim === "" ? match.length : Math.min(match.length, 20);
      const nomi = Array.from(document.querySelectorAll(".conc-card-nome")).map((n) => n.textContent);
      const tuttiValidi = nomi.every((n) => match.some((r) => r.nome === n));
      return { atteso, trovati: nomi.length, tuttiValidi };
    }, [tipo, scelta, simbolo]);
    verifica("concierge " + tipo + " (" + scelta + ", " + simbolo + "): " + esito.trovati + " risultati, attesi " + esito.atteso, esito.trovati === esito.atteso && esito.tuttiValidi, JSON.stringify(esito));
    if (tipo === "ristorante") {
      /* «Dove dormire» (dal commit 767ace5): hotel.js si chiede solo dopo i
         suggerimenti di ristoranti, per aggiungere il bottone alle schede gia'
         mostrate; mai all'apertura ne' prima della scelta del simbolo */
      await nu.pagina.waitForFunction(() => !!window.HOTEL, null, { timeout: 10000 }).catch(() => {});
      await nu.pagina.waitForTimeout(300);
      verifica("concierge ristorante: prima dei suggerimenti solo guida.js, una volta", primaDeiSuggerimenti.guida === 1 && primaDeiSuggerimenti.hotel === 0, JSON.stringify(primaDeiSuggerimenti));
      verifica("concierge ristorante: hotel.js arriva dopo i suggerimenti, una volta (guida.js sempre una volta)", nu.richieste.guida === 1 && nu.richieste.hotel === 1, JSON.stringify(nu.richieste));
    } else {
      verifica("concierge " + tipo + ": un solo file caricato, una volta", nu.richieste.hotel === 1 && nu.richieste.guida === 0, JSON.stringify(nu.richieste));
    }
    verifica("concierge " + tipo + ": zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    await nu.contesto.close();
  }

  /* 8) concierge in itinerario.html mentre il secondo tempo sta caricando: stessa richiesta */
  {
    const nu = await nuovaPagina(browser, { ritardo: 2000 });
    await nu.pagina.goto(NUOVO + "/itinerario.html?i=islay-jura", { waitUntil: "domcontentloaded" });
    await nu.pagina.waitForFunction(() => document.body.classList.contains("pronto"));
    await nu.pagina.waitForFunction(() => performance.getEntriesByType("resource").length >= 0 && document.querySelector('script[src="guida.js"]'), null, { timeout: 5000 });
    await nu.pagina.click("#conc-bottone");
    await nu.pagina.click('.conc-opzione[data-tipo="ristorante"]');
    await nu.pagina.waitForSelector("#conc-regione", { timeout: 10000 });
    await attendiFine(nu.pagina, true);
    verifica("itinerario.html: concierge durante il secondo tempo, una sola richiesta per file", nu.richieste.guida === 1 && nu.richieste.hotel === 1, JSON.stringify(nu.richieste));
    verifica("itinerario.html: concierge durante il secondo tempo, zero errori", nu.errori.length === 0, nu.errori.join(" / "));
    await nu.contesto.close();
  }

  await browser.close();
  console.log("\nAsserzioni: " + (ok + falliti) + "  |  OK: " + ok + "  |  FAIL: " + falliti);
  const iubendaInRete = rapportoIubenda();
  process.exit((falliti) || iubendaInRete ? 1 : 0);
})();
