// Misura FCP/LCP/CLS e tempi di rete su un telefono, replicando le condizioni
// di PageSpeed Insights (Moto G Power, 4G lenta, CPU rallentata 4x).
// Node, ES module. Usa Playwright (channel "chrome" se il chromium incluso non c'è).
// Uso: node misura-mobile.mjs <indirizzo> [etichetta] [--senza-jxl] [--prove N]
//   --senza-jxl: toglie image/jxl dall'intestazione Accept delle richieste
//                immagine (come un Chrome senza JPEG XL)
//   --prove N:   numero di misure (predefinito 3)

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti

const ARGOMENTI = process.argv.slice(2);
const SENZA_JXL = ARGOMENTI.includes("--senza-jxl");
const iProve = ARGOMENTI.indexOf("--prove");
const PROVE = iProve !== -1 ? Math.max(1, Number(ARGOMENTI[iProve + 1]) || 3) : 3;
const POSIZIONALI = ARGOMENTI.filter((a, i) => !a.startsWith("--") && !(iProve !== -1 && i === iProve + 1));
const INDIRIZZO = POSIZIONALI[0];
const ETICHETTA = POSIZIONALI[1] || "misura";

if (!INDIRIZZO) {
  console.error("Uso: node misura-mobile.mjs <indirizzo> [etichetta]");
  process.exit(1);
}

const USER_AGENT_ANDROID =
  "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36";

async function avviaBrowser() {
  try {
    const b = await chromium.launch();
    console.log("Browser: chromium di Playwright.");
    return b;
  } catch (e1) {
    console.log("Chromium di Playwright non disponibile (" + e1.message.split("\n")[0] + "), provo channel \"chrome\"...");
    try {
      const b = await chromium.launch({ channel: "chrome" });
      console.log("Browser: Google Chrome del Mac (channel \"chrome\").");
      return b;
    } catch (e2) {
      console.error("Nemmeno Google Chrome del Mac è disponibile per Playwright.");
      console.error(e2.message);
      process.exit(1);
    }
  }
}

function mediana(valori) {
  const v = valori.filter((x) => x != null && !isNaN(x)).slice().sort((a, b) => a - b);
  if (!v.length) return null;
  const meta = Math.floor(v.length / 2);
  return v.length % 2 ? v[meta] : (v[meta - 1] + v[meta]) / 2;
}

async function misuraUnaVolta(browser, indirizzo) {
  const contesto = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    userAgent: USER_AGENT_ANDROID,
    isMobile: true,
    hasTouch: true,
  });
  const pagina = await contesto.newPage();

  /* --senza-jxl: stessa richiesta, ma senza image/jxl nell'Accept delle immagini */
  let acceptImmagini = "";
  if (SENZA_JXL) {
    await pagina.route("**/*", async (route) => {
      if (bloccato(route.request().url())) return route.fallback(); // al blocco (iubenda, statistiche), non in rete
      const req = route.request();
      if (req.resourceType() !== "image") return route.continue();
      const h = await req.allHeaders();
      const accept = (h["accept"] || "").split(",").map((x) => x.trim()).filter((x) => !/^image\/jxl/.test(x)).join(",");
      if (!acceptImmagini) acceptImmagini = accept;
      return route.continue({ headers: { ...h, accept } });
    });
  } else {
    pagina.on("request", async (req) => {
      if (req.resourceType() === "image" && !acceptImmagini) { try { acceptImmagini = (await req.allHeaders())["accept"] || ""; } catch (e) {} }
    });
  }

  const cdp = await contesto.newCDPSession(pagina);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 209715,
    uploadThroughput: 96000,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Performance.enable");

  let byteTotali = 0;
  const urlRichiesta = {}, risposte = {};
  cdp.on("Network.responseReceived", (ev) => { urlRichiesta[ev.requestId] = ev.response.url; risposte[ev.response.url] = { tipo: ev.response.mimeType }; });
  cdp.on("Network.loadingFinished", (ev) => {
    byteTotali += ev.encodedDataLength || 0;
    const u = urlRichiesta[ev.requestId];
    if (u && risposte[u]) risposte[u].byte = ev.encodedDataLength || 0;
  });

  await pagina.addInitScript(() => {
    window.__m = {
      fcp: null,
      lcp: null,
      lcpElement: "",
      lcpUrl: "",
      cls: 0,
      heroLogoAt: null,
      heroImgAt: null,
      heroImgUrl: "",
    };
    try {
      new PerformanceObserver(function (list) {
        for (const voce of list.getEntries()) {
          if (voce.name === "first-contentful-paint") window.__m.fcp = voce.startTime;
        }
      }).observe({ type: "paint", buffered: true });
    } catch (e) {}
    try {
      new PerformanceObserver(function (list) {
        const voci = list.getEntries();
        const ultima = voci[voci.length - 1];
        if (ultima) {
          window.__m.lcp = ultima.renderTime || ultima.loadTime || ultima.startTime;
          window.__m.lcpElement = ultima.element
            ? ultima.element.tagName + (ultima.element.className ? "." + String(ultima.element.className).split(" ").join(".") : "")
            : "";
          window.__m.lcpUrl = ultima.url || "";
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
    } catch (e) {}
    try {
      new PerformanceObserver(function (list) {
        for (const voce of list.getEntries()) {
          if (!voce.hadRecentInput) window.__m.cls += voce.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch (e) {}

    const mo = new MutationObserver(function () {
      if (window.__m.heroLogoAt == null) {
        const el = document.querySelector("img.hero-logo");
        if (el) window.__m.heroLogoAt = performance.now();
      }
      if (window.__m.heroImgAt == null) {
        const el = document.querySelector(".hero-img");
        if (el) {
          window.__m.heroImgAt = performance.now();
          const bg = el.style.backgroundImage || "";
          const m = bg.match(/url\(["']?(.*?)["']?\)/);
          window.__m.heroImgUrl = m ? m[1] : "";
        }
      }
      if (window.__m.heroLogoAt != null && window.__m.heroImgAt != null) mo.disconnect();
    });
    mo.observe(document, { childList: true, subtree: true });
  });

  await pagina.goto(indirizzo, { waitUntil: "load", timeout: 60000 });
  await pagina.waitForTimeout(5000);

  const m = await pagina.evaluate(() => window.__m);

  const risorse = await pagina.evaluate((heroImgUrl) => {
    function cerca(regex) {
      const voce = performance.getEntriesByType("resource").find((e) => regex.test(e.name));
      if (!voce) return null;
      return { url: voce.name, inizio: Math.round(voce.startTime), fine: Math.round(voce.responseEnd) };
    }
    let primaFoto = null;
    if (heroImgUrl) {
      const voce = performance.getEntriesByType("resource").find((e) => e.name === heroImgUrl || e.name.indexOf(heroImgUrl) !== -1);
      if (voce) primaFoto = { url: voce.name, inizio: Math.round(voce.startTime), fine: Math.round(voce.responseEnd) };
    }
    return {
      dati: cerca(/\/dati\.js(\?|$)/),
      itinerari: cerca(/\/itinerari\.js(\?|$)/),
      motore: cerca(/\/motore\.js(\?|$)/),
      stile: cerca(/\/stile\.css(\?|$)/),
      primaFoto,
    };
  }, m.heroImgUrl);

  const metriche = await cdp.send("Performance.getMetrics");
  function trovaMetrica(nome) {
    const voce = metriche.metrics.find((x) => x.name === nome);
    return voce ? voce.value : null;
  }

  await contesto.close();

  return {
    fcp: m.fcp != null ? Math.round(m.fcp) : null,
    lcp: m.lcp != null ? Math.round(m.lcp) : null,
    lcpElement: m.lcpElement,
    lcpUrl: m.lcpUrl,
    lcpTipo: (risposte[m.lcpUrl] || {}).tipo || "",
    lcpByte: (risposte[m.lcpUrl] || {}).byte || null,
    acceptImmagini,
    cls: m.cls,
    heroLogoAt: m.heroLogoAt != null ? Math.round(m.heroLogoAt) : null,
    heroImgAt: m.heroImgAt != null ? Math.round(m.heroImgAt) : null,
    scriptDuration: trovaMetrica("ScriptDuration"),
    taskDuration: trovaMetrica("TaskDuration"),
    layoutDuration: trovaMetrica("LayoutDuration"),
    byteTotali,
    risorse,
  };
}

function stampaRisultato(etichettaMisura, r) {
  console.log("");
  console.log(`--- ${etichettaMisura} ---`);
  console.log(`FCP: ${r.fcp} ms`);
  console.log(`LCP: ${r.lcp} ms  |  elemento: ${r.lcpElement || "-"}  |  url: ${r.lcpUrl || "-"}`);
  if (r.lcpByte != null) console.log(`Risorsa LCP: ${r.lcpTipo || "?"}, ${(r.lcpByte / 1024).toFixed(1)} KiB`);
  console.log(`Accept delle immagini: ${r.acceptImmagini || "-"}`);
  console.log(`CLS: ${r.cls.toFixed(4)}`);
  console.log(`img.hero-logo compare a: ${r.heroLogoAt} ms`);
  console.log(`primo .hero-img compare a: ${r.heroImgAt} ms`);
  if (r.risorse.primaFoto) {
    console.log(`Prima foto galleria: ${r.risorse.primaFoto.inizio}–${r.risorse.primaFoto.fine} ms  (${r.risorse.primaFoto.url})`);
  } else {
    console.log("Prima foto galleria: non rilevata");
  }
  console.log(`ScriptDuration: ${r.scriptDuration != null ? r.scriptDuration.toFixed(3) + " s" : "-"}`);
  console.log(`TaskDuration: ${r.taskDuration != null ? r.taskDuration.toFixed(3) + " s" : "-"}`);
  console.log(`LayoutDuration: ${r.layoutDuration != null ? r.layoutDuration.toFixed(3) + " s" : "-"}`);
  console.log(`Byte totali trasferiti: ${r.byteTotali} (${(r.byteTotali / 1024).toFixed(1)} KB)`);
  console.log("Cronologia file:");
  ["dati", "itinerari", "motore", "stile"].forEach((k) => {
    const v = r.risorse[k];
    console.log(`  ${k}: ${v ? `${v.inizio}–${v.fine} ms` : "non trovato"}`);
  });
}

(async function main() {
  console.log(`Indirizzo: ${INDIRIZZO}  |  Etichetta: ${ETICHETTA}`);
  console.log("Profilo: 412x823, dpr 1.75, isMobile, latenza 150ms, 209715 B/s giù, 96000 B/s su, CPU x4" + (SENZA_JXL ? ", Accept immagini senza image/jxl" : "") + `, ${PROVE} prove`);
  const browser = await avviaBrowser();

  const risultati = [];
  for (let i = 1; i <= PROVE; i++) {
    const r = await misuraUnaVolta(browser, INDIRIZZO);
    risultati.push(r);
    stampaRisultato(`Misura ${i}/${PROVE}`, r);
  }

  await browser.close();
  if (rapportoIubenda()) process.exitCode = 1;

  console.log("");
  console.log(`=== Mediane su ${PROVE} misure ===`);
  console.log(`FCP: ${mediana(risultati.map((r) => r.fcp))} ms`);
  console.log(`LCP: ${mediana(risultati.map((r) => r.lcp))} ms`);
  console.log(`Risorsa LCP: ${[...new Set(risultati.map((r) => r.lcpTipo))].join(", ") || "-"}, ${(mediana(risultati.map((r) => r.lcpByte)) / 1024).toFixed(1)} KiB`);
  console.log(`CLS: ${mediana(risultati.map((r) => r.cls))}`);
  console.log(`img.hero-logo compare a: ${mediana(risultati.map((r) => r.heroLogoAt))} ms`);
  console.log(`primo .hero-img compare a: ${mediana(risultati.map((r) => r.heroImgAt))} ms`);
  console.log(`ScriptDuration: ${mediana(risultati.map((r) => r.scriptDuration))} s`);
  console.log(`TaskDuration: ${mediana(risultati.map((r) => r.taskDuration))} s`);
  console.log(`LayoutDuration: ${mediana(risultati.map((r) => r.layoutDuration))} s`);
  console.log(`Byte totali trasferiti: ${mediana(risultati.map((r) => r.byteTotali))}`);
})();
