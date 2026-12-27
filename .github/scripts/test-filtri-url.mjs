// Test dello stato dei filtri nell'indirizzo di guida.html e hotel.html
// (q/regione/provincia/simbolo: lettura all'avvio, scrittura con
// history.replaceState ritardata). Usa Playwright su un server locale, quindi
// richiede: node .github/scripts/server-gzip.mjs . <porta>
// Uso: node .github/scripts/test-filtri-url.mjs [http://localhost:<porta>]
// Node, ES module.

import { chromium } from "playwright";
import { rapportoIubenda, bloccato } from "./blocca-iubenda.mjs"; // iubenda e statistiche Cloudflare serviti vuoti, mai eseguiti
import fs from "node:fs";
import vm from "node:vm";

// Conteggi attesi ricavati dai dati del repository (guida.js e hotel.js), per
// le prove del filtro per provincia (sezione 3c).
function caricaDati(file, nome) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, "utf8") + ";this.__dati = " + nome + ";", ctx);
  return ctx.__dati;
}
const DATI_GUIDA = caricaDati("guida.js", "GUIDA");
const DATI_HOTEL = caricaDati("hotel.js", "HOTEL");
const contaDati = (dati, regione, prov) => dati.filter((r) => r.regione === regione && r.prov === prov).length;

const BASE = process.argv[2] || "http://localhost:8198";
let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) { ok++; console.log("OK  " + descrizione); }
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

async function avviaBrowser() {
  try { return await chromium.launch(); } catch (e) { return await chromium.launch({ channel: "chrome" }); }
}

async function nuovoContesto(browser) {
  const contesto = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75 });
  const pagina = await contesto.newPage();
  const erroriConsole = [];
  pagina.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const t = msg.text();
    if (/cloudflareinsights\.com/.test(t)) return; // beacon CORS su localhost, pre-esistente, indipendente
    if (t === "Failed to load resource: net::ERR_FAILED") return; // stesso beacon, voce di rete separata
    erroriConsole.push(t);
  });
  pagina.on("pageerror", (err) => { erroriConsole.push("pageerror: " + err.message); });
  await contesto.addInitScript(() => { localStorage.setItem("vpd-benvenuto-visto", "1"); });
  return { contesto, pagina, erroriConsole };
}

async function accettaCookie(pagina) {
  /* iubenda e' bloccato (blocca-iubenda.mjs): il banner dei cookie non compare
     e non c'e' niente da rifiutare; la funzione resta per non toccare i casi */
}

(async function main() {
  console.log("Indirizzo base: " + BASE);
  const browser = await avviaBrowser();

  // --- 1) guida.html?q=zurigo ---
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html?q=zurigo", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const valoreInput = await pagina.locator("#cerca-nome").inputValue();
    const numero = await pagina.locator("#guida-lista .rist").count();
    const conteggio = (await pagina.locator("#guida-conteggio").textContent()).trim();
    verifica('1) campo compilato con "zurigo"', valoreInput === "zurigo", "trovato: " + valoreInput);
    verifica("1) 2 risultati", numero === 2, "trovati: " + numero);
    verifica('1) conteggio corretto ("2 ristoranti trovati")', conteggio === "2 ristoranti trovati", "trovato: " + conteggio);
    verifica("1) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }

  // --- 2) guida.html?regione=Lombardia&q=osteria vs digitazione a mano ---
  {
    const { contesto, pagina } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html?regione=Lombardia&q=osteria", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const selRegione = await pagina.locator("#cerca-regione").inputValue();
    const numeroUrl = await pagina.locator("#guida-lista .rist").count();
    verifica('2) select regione impostato su "Lombardia"', selRegione === "Lombardia", "trovato: " + selRegione);
    await contesto.close();

    const { contesto: c2, pagina: p2 } = await nuovoContesto(browser);
    await p2.goto(BASE + "/guida.html", { waitUntil: "domcontentloaded" });
    await accettaCookie(p2);
    await p2.waitForTimeout(1000);
    await p2.locator("#cerca-regione").selectOption("Lombardia");
    await p2.locator("#cerca-nome").fill("osteria");
    await p2.waitForTimeout(500);
    const numeroManuale = await p2.locator("#guida-lista .rist").count();
    verifica("2) stesso conteggio di quando digitato a mano", numeroUrl === numeroManuale, "url=" + numeroUrl + " manuale=" + numeroManuale);
    await c2.close();
  }

  // --- 3) hotel.html?regione=Svizzera&provincia=GE&q=... poi provincia non valida ---
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/hotel.html?regione=Svizzera&provincia=GE&q=hotel", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const selRegione = await pagina.locator("#cerca-regione-h").inputValue();
    const selProvincia = await pagina.locator("#cerca-provincia-h").inputValue();
    const valoreQ = await pagina.locator("#cerca-nome-h").inputValue();
    verifica('3) regione="Svizzera" applicata', selRegione === "Svizzera", "trovato: " + selRegione);
    verifica('3) provincia="GE" applicata', selProvincia === "GE", "trovato: " + selProvincia);
    verifica('3) q="hotel" applicato', valoreQ === "hotel", "trovato: " + valoreQ);
    verifica("3) nessun errore console (parametri validi)", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/hotel.html?regione=Svizzera&provincia=ZZZ", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const selProvincia = await pagina.locator("#cerca-provincia-h").inputValue();
    verifica('3b) provincia non valida ("ZZZ") ignorata in silenzio', selProvincia === "", "trovato: " + JSON.stringify(selProvincia));
    verifica("3b) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }

  // --- 3c) province che mancavano dal menu: compaiono, vengono applicate dall'indirizzo
  //          e il numero di schede mostrate coincide con quello contato dai dati ---
  for (const prova of [
    { pagina: "/guida.html", sel: "#cerca-provincia", lista: "#guida-lista .rist", dati: DATI_GUIDA, regione: "Sicilia", prov: "ME", atteso: 4 },
    { pagina: "/hotel.html", sel: "#cerca-provincia-h", lista: "#guida-lista .rist", dati: DATI_HOTEL, regione: "Sicilia", prov: "CT", atteso: 2 },
    { pagina: "/hotel.html", sel: "#cerca-provincia-h", lista: "#guida-lista .rist", dati: DATI_HOTEL, regione: "Svizzera", prov: "GL", atteso: 1 },
    { pagina: "/guida.html", sel: "#cerca-provincia", lista: "#guida-lista .rist", dati: DATI_GUIDA, regione: "Campania", prov: "NA", atteso: null },
  ]) {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    const indirizzo = prova.pagina + "?regione=" + encodeURIComponent(prova.regione) + "&provincia=" + prova.prov;
    await pagina.goto(BASE + indirizzo, { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const opzioni = await pagina.locator(prova.sel + " option").evaluateAll((o) => o.map((x) => x.value));
    const scelta = await pagina.locator(prova.sel).inputValue();
    const mostrate = await pagina.locator(prova.lista).count();
    const daiDati = contaDati(prova.dati, prova.regione, prova.prov);
    verifica("3c) " + indirizzo + ": " + prova.prov + " compare nel menu delle province", opzioni.includes(prova.prov), "opzioni: " + opzioni.filter(Boolean).join(","));
    verifica("3c) " + indirizzo + ": " + prova.prov + " selezionata", scelta === prova.prov, "trovato: " + JSON.stringify(scelta));
    verifica("3c) " + indirizzo + ": " + mostrate + " schede mostrate = " + daiDati + " contate dai dati", mostrate === daiDati && daiDati > 0, "mostrate: " + mostrate + ", dai dati: " + daiDati);
    if (prova.atteso !== null) verifica("3c) " + indirizzo + ": conteggio dai dati = " + prova.atteso + " atteso", daiDati === prova.atteso, "dai dati: " + daiDati);
    verifica("3c) " + indirizzo + ": nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }

  // --- 4) digitazione manuale -> indirizzo si aggiorna col debounce; cancellazione -> indirizzo pulito ---
  {
    const { contesto, pagina } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    await pagina.locator("#cerca-nome").fill("svizzera");
    await pagina.waitForTimeout(500); // > 300ms di debounce
    const url1 = new URL(pagina.url());
    verifica("4) indirizzo contiene q=svizzera dopo il debounce", url1.searchParams.get("q") === "svizzera", "url: " + pagina.url());

    await pagina.locator("#cerca-nome").fill("");
    await pagina.waitForTimeout(500);
    const url2 = pagina.url();
    const senzaQuery = url2 === BASE + "/guida.html";
    verifica("4) cancellando il testo l'indirizzo torna pulito (senza ?)", senzaQuery, "url: " + url2);
    await contesto.close();
  }

  // --- 5) digito, navigo altrove, goBack ripristina campo e risultati ---
  {
    const { contesto, pagina } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    await pagina.locator("#cerca-nome").fill("svizzera");
    await pagina.waitForTimeout(500);
    await pagina.goto(BASE + "/index.html", { waitUntil: "domcontentloaded" });
    await pagina.waitForTimeout(500);
    await pagina.goBack();
    await pagina.waitForTimeout(1000);
    const valoreDopo = await pagina.locator("#cerca-nome").inputValue();
    const numeroDopo = await pagina.locator("#guida-lista .rist").count();
    verifica('5) goBack ripristina il campo ("svizzera")', valoreDopo === "svizzera", "trovato: " + valoreDopo);
    verifica("5) goBack ripristina i risultati filtrati (>0 e coerenti)", numeroDopo > 0, "trovati: " + numeroDopo);
    await contesto.close();
  }

  // --- 6) history.length non cresce con la digitazione (replaceState) ---
  {
    const { contesto, pagina } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const lunghezzaPrima = await pagina.evaluate(() => window.history.length);
    await pagina.locator("#cerca-nome").fill("s");
    await pagina.waitForTimeout(350);
    await pagina.locator("#cerca-nome").fill("sv");
    await pagina.waitForTimeout(350);
    await pagina.locator("#cerca-nome").fill("svi");
    await pagina.waitForTimeout(350);
    const lunghezzaDopo = await pagina.evaluate(() => window.history.length);
    verifica("6) history.length invariata (replaceState, non pushState)", lunghezzaDopo === lunghezzaPrima, "prima=" + lunghezzaPrima + " dopo=" + lunghezzaDopo);
    await contesto.close();
  }

  // --- 7) parametri malformati: nessun errore console, pagina non vuota ---
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html?q=%E0%A4%A", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const haContenuto = await pagina.locator("#guida-conteggio").textContent();
    verifica("7a) ?q=%E0%A4%A non causa errori console", erroriConsole.length === 0, erroriConsole.join(" | "));
    verifica("7a) pagina non vuota (il conteggio mostra qualcosa)", haContenuto.trim().length > 0, "trovato: " + JSON.stringify(haContenuto));
    await contesto.close();
  }
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html?regione%5B%5D=x", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const haContenuto = await pagina.locator("#guida-conteggio").textContent();
    const selRegione = await pagina.locator("#cerca-regione").inputValue();
    verifica("7b) ?regione[]=x non causa errori console", erroriConsole.length === 0, erroriConsole.join(" | "));
    verifica("7b) regione[] ignorato (select resta vuoto)", selRegione === "", "trovato: " + selRegione);
    verifica("7b) pagina non vuota", haContenuto.trim().length > 0, "trovato: " + JSON.stringify(haContenuto));
    await contesto.close();
  }

  // --- 8) link storico guida.html?regione=Toscana: conteggio dei ristoranti toscani (38 quando il test è nato; 37 da dicembre 2026, tolta L'Oste di Calenzano) ---
  {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + "/guida.html?regione=Toscana", { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    const selRegione = await pagina.locator("#cerca-regione").inputValue();
    const numero = await pagina.locator("#guida-lista .rist").count();
    const conteggio = (await pagina.locator("#guida-conteggio").textContent()).trim();
    verifica('8) link storico: select regione="Toscana"', selRegione === "Toscana", "trovato: " + selRegione);
    verifica("8) link storico: 37 risultati (i ristoranti toscani della guida)", numero === 37, "trovati: " + numero);
    verifica('8) link storico: conteggio "37 ristoranti trovati"', conteggio === "37 ristoranti trovati", "trovato: " + conteggio);
    verifica("8) link storico: nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }

  // --- 9 generale: nessun errore console su tutte le pagine base ---
  for (const pagina_ of ["/guida.html", "/hotel.html"]) {
    const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
    await pagina.goto(BASE + pagina_, { waitUntil: "domcontentloaded" });
    await accettaCookie(pagina);
    await pagina.waitForTimeout(1000);
    verifica("9) nessun errore console su " + pagina_ + " (senza parametri)", erroriConsole.length === 0, erroriConsole.join(" | "));
    await contesto.close();
  }

  // --- 10) riquadri «nella stessa zona»: compaiono solo se tutte le schede in
  //     elenco hanno la stessa regione e la stessa prov; senza filtri, con piu'
  //     zone, con un simbolo che attraversa le zone o con zero risultati no.
  //     Banner dei cookie nascosto con uno stile, senza cliccare. ---
  {
    const PAGINE = {
      "guida.html": { box: "#guida-alberghi-zona", altri: "HOTEL", selProv: "#cerca-provincia", rp: ["Lombardia", "MN"] },
      "hotel.html": { box: "#guida-ristoranti-zona", altri: "GUIDA", selProv: "#cerca-provincia-h", rp: ["Toscana", "FI"] },
    };
    const CASI = [
      ["nessun filtro", "", null],
      ["solo regione", "regione=Liguria", null],
      ["regione e provincia", "RP", "RP"],
      ["ricerca con una sola provincia", "q=Firenze", "Toscana/FI"],
      ["ricerca con piu' province", "q=Venezia", null],
      ["simbolo", "simbolo=" + encodeURIComponent("🌅"), null],
      ["zero risultati", "q=zzzzqq", null],
    ];
    const leggiRiquadro = (pagina, c) => pagina.evaluate((c) => {
      const box = document.querySelector(c.box);
      const fonte = window[c.altri] || [];
      const nomi = Array.from(box.querySelectorAll(".rist-nome")).map((x) => x.textContent.trim());
      const zone = Array.from(new Set(nomi.map((n) => { const x = fonte.find((f) => f.nome === n); return x ? x.regione + "/" + x.prov : "?"; })));
      return { pieno: box.innerHTML.trim() !== "", altezza: box.getBoundingClientRect().height, zone, elenco: document.querySelectorAll("#guida-lista article.rist").length };
    }, c);
    for (const [pag, c] of Object.entries(PAGINE)) {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await contesto.addInitScript(() => {
        document.addEventListener("DOMContentLoaded", () => {
          const s = document.createElement("style");
          s.textContent = "#iubenda-cs-banner,.iubenda-cs-container,[id^=iubenda]{display:none!important}";
          document.head.appendChild(s);
        });
      });
      const zonaRP = c.rp.join("/");
      for (const [nome, qs0, atteso0] of CASI) {
        const qs = qs0 === "RP" ? "regione=" + c.rp[0] + "&provincia=" + c.rp[1] : qs0;
        const atteso = atteso0 === "RP" ? zonaRP : atteso0;
        await pagina.goto(BASE + "/" + pag + (qs ? "?" + qs : ""), { waitUntil: "networkidle" });
        await pagina.waitForFunction((v) => !!window[v], c.altri, { timeout: 15000 });
        await pagina.waitForTimeout(300);
        const r = await leggiRiquadro(pagina, c);
        if (atteso) {
          verifica("10) " + pag + " " + nome + ": riquadro presente, zona " + atteso,
            r.pieno && r.zone.length === 1 && r.zone[0] === atteso, JSON.stringify(r));
        } else {
          verifica("10) " + pag + " " + nome + ": nessun riquadro e nessuno spazio",
            !r.pieno && r.altezza === 0, JSON.stringify(r));
        }
      }
      // togliendo e rimettendo la provincia il riquadro sparisce e ricompare
      await pagina.goto(BASE + "/" + pag + "?regione=" + c.rp[0] + "&provincia=" + c.rp[1], { waitUntil: "networkidle" });
      await pagina.waitForFunction((v) => !!window[v], c.altri, { timeout: 15000 });
      await pagina.selectOption(c.selProv, "");
      await pagina.waitForTimeout(200);
      const senza = await leggiRiquadro(pagina, c);
      verifica("10) " + pag + " togliendo la provincia il riquadro sparisce", !senza.pieno && senza.altezza === 0, JSON.stringify(senza));
      await pagina.selectOption(c.selProv, c.rp[1]);
      await pagina.waitForTimeout(200);
      const con = await leggiRiquadro(pagina, c);
      verifica("10) " + pag + " rimettendo la provincia il riquadro torna con la zona " + zonaRP,
        con.pieno && con.zone.length === 1 && con.zone[0] === zonaRP, JSON.stringify(con));
      verifica("10) " + pag + " nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }
  }

  // --- 11) «Dove dormire»: bottone nelle schede dei ristoranti solo se in
  //     hotel.js c'e' un albergo della stessa citta' (citta' intera, senza
  //     maiuscole e accenti); hotel.html?citta= filtra sulla citta' esatta,
  //     mostra «Alberghi a <citta'>», si somma agli altri filtri e si toglie.
  //     Banner dei cookie nascosto con uno stile, senza cliccare. ---
  {
    const chiave = (c) => String(c || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
    const cittaHotel = new Set(DATI_HOTEL.map((h) => chiave(h.citta)));
    const conLink = DATI_GUIDA.filter((r) => cittaHotel.has(chiave(r.citta)));
    const nascondiCookie = (contesto) => contesto.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        const s = document.createElement("style");
        s.textContent = "#iubenda-cs-banner,.iubenda-cs-container,[id^=iubenda]{display:none!important}";
        document.head.appendChild(s);
      });
    });

    // 11a) guida.html: dopo l'arrivo di hotel.js il bottone e' in tutte e sole
    //      le schede con un albergo in citta'
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      await pagina.goto(BASE + "/guida.html", { waitUntil: "networkidle" });
      await pagina.waitForFunction(() => !!window.HOTEL, null, { timeout: 15000 });
      await pagina.waitForTimeout(300);
      const r = await pagina.evaluate(() => {
        const schede = Array.from(document.querySelectorAll("#guida-lista article.rist"));
        return {
          schede: schede.length,
          conLink: schede.filter((a) => a.querySelector(".btn-dormire")).map((a) => a.querySelector(".rist-nome").childNodes[0].textContent.trim()),
          doppi: schede.filter((a) => a.querySelectorAll(".btn-dormire").length > 1).length,
          testi: Array.from(new Set(Array.from(document.querySelectorAll("#guida-lista .btn-dormire")).map((b) => b.textContent))),
        };
      });
      const attesi = conLink.map((x) => x.nome);
      verifica("11a) guida.html: " + r.conLink.length + " schede con «Dove dormire» = " + attesi.length + " contate dai dati",
        r.conLink.length === attesi.length && attesi.every((n) => r.conLink.includes(n)), "mostrate: " + r.conLink.length);
      verifica("11a) guida.html: mai due bottoni nella stessa scheda", r.doppi === 0, "doppi: " + r.doppi);
      verifica('11a) guida.html: testo del bottone «Dove dormire»', r.testi.length === 1 && r.testi[0] === "Dove dormire", JSON.stringify(r.testi));
      verifica("11a) guida.html: nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 11b) un ristorante con alberghi in citta' ha il bottone verso hotel.html?citta=,
    //      uno senza alberghi in citta' non ce l'ha (filtrati per nome con ?q=)
    {
      const conH = DATI_GUIDA.find((r) => chiave(r.citta) === "venezia");
      const senzaH = DATI_GUIDA.find((r) => !cittaHotel.has(chiave(r.citta)) && DATI_GUIDA.filter((x) => x.nome === r.nome).length === 1);
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      for (const [r, deveAverlo] of [[conH, true], [senzaH, false]]) {
        await pagina.goto(BASE + "/guida.html?q=" + encodeURIComponent(r.nome), { waitUntil: "networkidle" });
        await pagina.waitForFunction(() => !!window.HOTEL, null, { timeout: 15000 });
        await pagina.waitForTimeout(300);
        const href = await pagina.evaluate((nome) => {
          const a = Array.from(document.querySelectorAll("#guida-lista article.rist")).find((x) => x.querySelector(".rist-nome").childNodes[0].textContent.trim() === nome);
          if (!a) return "SCHEDA NON TROVATA";
          const b = a.querySelector(".btn-dormire");
          return b ? b.getAttribute("href") : null;
        }, r.nome);
        if (deveAverlo) verifica("11b) " + r.nome + " (" + r.citta + "): bottone verso hotel.html?citta=Venezia", href === "hotel.html?citta=Venezia", "href: " + href);
        else verifica("11b) " + r.nome + " (" + r.citta + ", nessun albergo in citta'): nessun bottone", href === null, "href: " + href);
      }
      verifica("11b) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 11c) hotel.html?citta=Venezia e ?citta=Roma: solo alberghi di quella citta',
    //      tanti quanti nei dati; filtro visibile; maiuscole e accenti indifferenti
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      for (const [param, citta] of [["Venezia", "Venezia"], ["Roma", "Roma"], ["venezia", "Venezia"], ["ROMA", "Roma"]]) {
        await pagina.goto(BASE + "/hotel.html?citta=" + encodeURIComponent(param), { waitUntil: "networkidle" });
        const daiDati = DATI_HOTEL.filter((h) => h.citta === citta);
        const r = await pagina.evaluate(() => ({
          nomi: Array.from(document.querySelectorAll("#guida-lista article.rist .rist-nome")).map((x) => x.childNodes[0].textContent.trim()),
          filtro: ((document.querySelector("#filtro-citta .filtro-citta-testo") || {}).textContent || ""),
          conteggio: document.getElementById("guida-conteggio").textContent.trim(),
        }));
        const soloQuella = r.nomi.length > 0 && r.nomi.every((n) => daiDati.some((h) => h.nome === n));
        verifica("11c) citta=" + param + ": solo alberghi di " + citta + " (" + r.nomi.length + " = " + daiDati.length + " dai dati)",
          soloQuella && r.nomi.length === daiDati.length, JSON.stringify(r.nomi));
        verifica("11c) citta=" + param + ': filtro visibile «Alberghi a ' + citta + '»', r.filtro === "Alberghi a " + citta, "trovato: " + JSON.stringify(r.filtro));
      }
      // q=Venezia, invece, trova anche alberghi di altre citta' (per la regione):
      // e' il motivo del parametro nuovo
      await pagina.goto(BASE + "/hotel.html?q=Venezia", { waitUntil: "networkidle" });
      const conQ = await pagina.locator("#guida-lista article.rist").count();
      verifica("11c) q=Venezia trova piu' alberghi di citta=Venezia (" + conQ + ")", conQ > DATI_HOTEL.filter((h) => h.citta === "Venezia").length, "q: " + conQ);
      verifica("11c) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 11d) convivenza con gli altri filtri, citta' sconosciuta ignorata, filtro tolto col ×
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      const re = "👑";
      await pagina.goto(BASE + "/hotel.html?citta=Venezia&simbolo=" + encodeURIComponent(re), { waitUntil: "networkidle" });
      const attesiRe = DATI_HOTEL.filter((h) => h.citta === "Venezia" && (h.note || "").includes(re)).length;
      const n1 = await pagina.locator("#guida-lista article.rist").count();
      verifica("11d) citta=Venezia + simbolo 👑: " + n1 + " = " + attesiRe + " dai dati", n1 === attesiRe && attesiRe > 0, "mostrati: " + n1);
      await pagina.selectOption("#cerca-simbolo-h", "");
      await pagina.waitForTimeout(450);
      const n2 = await pagina.locator("#guida-lista article.rist").count();
      const url2 = new URL(pagina.url());
      verifica("11d) togliendo il simbolo resta il filtro per citta' (3 alberghi, citta=Venezia nell'indirizzo)",
        n2 === DATI_HOTEL.filter((h) => h.citta === "Venezia").length && url2.searchParams.get("citta") === "Venezia" && !url2.searchParams.get("simbolo"), "n=" + n2 + " url=" + pagina.url());
      await pagina.click(".filtro-citta-togli");
      await pagina.waitForTimeout(100);
      const dopo = await pagina.evaluate(() => ({ filtro: !!document.getElementById("filtro-citta"), n: document.querySelectorAll("#guida-lista article.rist").length, url: location.href }));
      verifica("11d) col × il filtro sparisce, tornano tutti gli alberghi e l'indirizzo perde citta",
        !dopo.filtro && dopo.n === DATI_HOTEL.length && !new URL(dopo.url).searchParams.get("citta"), JSON.stringify(dopo));
      await pagina.goto(BASE + "/hotel.html?citta=Atlantide", { waitUntil: "networkidle" });
      const ign = await pagina.evaluate(() => ({ filtro: !!document.getElementById("filtro-citta"), n: document.querySelectorAll("#guida-lista article.rist").length }));
      verifica("11d) citta senza alberghi (Atlantide) ignorata in silenzio", !ign.filtro && ign.n === DATI_HOTEL.length, JSON.stringify(ign));
      await pagina.goto(BASE + "/hotel.html?citta=Vene", { waitUntil: "networkidle" });
      const parte = await pagina.evaluate(() => ({ filtro: !!document.getElementById("filtro-citta"), n: document.querySelectorAll("#guida-lista article.rist").length }));
      verifica("11d) parte di parola (citta=Vene) non filtra", !parte.filtro && parte.n === DATI_HOTEL.length, JSON.stringify(parte));
      verifica("11d) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 11e) hotel.html, riquadro «Ristoranti nella stessa zona»: stesso bottone
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      await pagina.goto(BASE + "/hotel.html?citta=Venezia", { waitUntil: "networkidle" });
      await pagina.waitForFunction(() => !!window.GUIDA, null, { timeout: 15000 });
      await pagina.waitForTimeout(300);
      const r = await pagina.evaluate(() => Array.from(document.querySelectorAll("#guida-ristoranti-zona article.rist")).map((a) => ({
        nome: a.querySelector(".rist-nome").textContent.trim(), citta: a.getAttribute("data-citta-rist"), href: (a.querySelector(".btn-dormire") || {}).getAttribute ? a.querySelector(".btn-dormire").getAttribute("href") : null })));
      const giusti = r.length > 0 && r.every((x) => (cittaHotel.has(chiave(x.citta)) ? x.href === "hotel.html?citta=" + encodeURIComponent(DATI_HOTEL.find((h) => chiave(h.citta) === chiave(x.citta)).citta) : x.href === null));
      verifica("11e) hotel.html?citta=Venezia: i " + r.length + " ristoranti nella stessa zona hanno il bottone solo se c'e' un albergo in citta'", giusti, JSON.stringify(r));
      verifica("11e) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 11f) concierge su index.html (pagina senza guida.js ne' hotel.js):
    //      ristoranti del Veneto, simbolo «Qualsiasi»; hotel.js arriva dopo i
    //      suggerimenti e il bottone si aggiunge alle schede gia' mostrate
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondiCookie(contesto);
      await pagina.goto(BASE + "/index.html", { waitUntil: "networkidle" });
      const hotelAllApertura = await pagina.evaluate(() => !!window.HOTEL);
      await pagina.click("#conc-bottone");
      await pagina.click('.conc-opzione[data-tipo="ristorante"]');
      await pagina.waitForSelector("#conc-regione");
      await pagina.selectOption("#conc-regione", "Veneto");
      await pagina.click("#conc-avanti-2");
      await pagina.click('.conc-opzione--simbolo[data-simbolo=""]');
      await pagina.waitForFunction(() => !!window.HOTEL, null, { timeout: 15000 });
      await pagina.waitForTimeout(300);
      const r = await pagina.evaluate(() => Array.from(document.querySelectorAll("#conc-corpo article.conc-card")).map((a) => ({
        citta: a.getAttribute("data-citta-rist"), n: a.querySelectorAll(".btn-dormire").length,
        href: a.querySelector(".btn-dormire") ? a.querySelector(".btn-dormire").getAttribute("href") : null })));
      const conB = r.filter((x) => x.n === 1).length;
      const giusti = r.length > 0 && r.every((x) => x.n <= 1 && (cittaHotel.has(chiave(x.citta)) ? x.href === "hotel.html?citta=" + encodeURIComponent(DATI_HOTEL.find((h) => chiave(h.citta) === chiave(x.citta)).citta) : x.href === null));
      verifica("11f) index.html: hotel.js non caricato all'apertura", !hotelAllApertura, "");
      verifica("11f) concierge, ristoranti del Veneto: " + conB + " su " + r.length + " col bottone, tutte e sole quelle con un albergo in citta'",
        giusti && conB > 0 && conB < r.length, JSON.stringify(r));
      verifica("11f) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }
  }

  // --- 12) concierge, «Lasciati ispirare»: scelta in evidenza, una domanda,
  //     proposte a caso con ristorante e albergo nella stessa citta' (o un
  //     Escape), mai la stessa due volte di fila; itinerari per la settimana;
  //     indietro; dati chiesti solo dopo la risposta. Banner nascosto, senza clic. ---
  {
    const chiave = (c) => String(c || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
    const ctxDati = { window: {} };
    vm.createContext(ctxDati);
    vm.runInContext(["dati.js", "itinerari.js", "escape.js"].map((f) => fs.readFileSync(f, "utf8")).join(";\n") + ";this.__T = T42;", ctxDati);
    const ITINERARI = Object.keys(ctxDati.__T.itinerari || {}), ESCAPE = Object.keys(ctxDati.__T.escape || {});
    const albergiPer = new Map();
    DATI_HOTEL.forEach((h) => { const k = chiave(h.citta); albergiPer.set(k, (albergiPer.get(k) || 0) + 1); });
    const ristPer = new Map();
    DATI_GUIDA.forEach((r) => { const k = chiave(r.citta); ristPer.set(k, (ristPer.get(k) || 0) + 1); });
    // classificazione del campo regione, letta da motore.js (fine settimana: solo Europa)
    const sorgenteMotore = fs.readFileSync("motore.js", "utf8");
    const elenco = (nome) => vm.runInNewContext(sorgenteMotore.match(new RegExp("const " + nome + " = (\\[[\\s\\S]*?\\]);"))[1]);
    const ITALIA = elenco("REGIONI_ITALIA"), EUROPA = elenco("PAESI_EUROPA"), FUORI = elenco("PAESI_FUORI_EUROPA");
    const europea = (reg) => ITALIA.includes(reg) || EUROPA.includes(reg);
    const regionePer = new Map();
    DATI_GUIDA.forEach((r) => { const k = chiave(r.citta); if (!regionePer.has(k)) regionePer.set(k, new Set()); regionePer.get(k).add(r.regione); });
    DATI_HOTEL.forEach((h) => { const k = chiave(h.citta); if (!regionePer.has(k)) regionePer.set(k, new Set()); regionePer.get(k).add(h.regione); });
    const TUTTE = [...ristPer.keys()].filter((k) => albergiPer.has(k));
    const LOCALITA = new Set(TUTTE.filter((k) => [...regionePer.get(k)].every(europea)));
    const nascondi = (contesto) => contesto.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        const s = document.createElement("style");
        s.textContent = "#iubenda-cs-banner,.iubenda-cs-container,[id^=iubenda]{display:none!important}";
        document.head.appendChild(s);
      });
    });
    const leggiProposta = (pagina) => pagina.evaluate(() => {
      const l = document.querySelector(".conc-luogo");
      const sez = Array.from(document.querySelectorAll("#conc-corpo .conc-sezione + .conc-risultati"));
      return {
        chiave: l ? l.dataset.chiaveIspira : null,
        nome: l ? l.querySelector(".conc-luogo-nome").textContent : null,
        rist: sez[0] ? Array.from(sez[0].querySelectorAll(".conc-card-citta")).map((x) => x.textContent) : [],
        alb: sez[1] ? Array.from(sez[1].querySelectorAll(".conc-card-citta")).map((x) => x.textContent) : [],
        tutti: (document.querySelector("#conc-corpo .conc-tutti") || {}).getAttribute ? document.querySelector("#conc-corpo .conc-tutti").getAttribute("href") : null,
        schede: document.querySelectorAll("#conc-corpo article.conc-card").length,
        link: Array.from(document.querySelectorAll("#conc-corpo article.conc-card .btn--pieno")).map((a) => a.getAttribute("href")),
      };
    });

    // 12c) classificazione e elenco completo delle localita' estraibili
    {
      const valori = [...new Set(DATI_GUIDA.concat(DATI_HOTEL).map((x) => x.regione).concat(ESCAPE.map((k) => ctxDati.__T.escape[k].regione)))];
      const nonClassificati = valori.filter((r) => !ITALIA.includes(r) && !EUROPA.includes(r) && !FUORI.includes(r));
      const doppi = valori.filter((r) => [ITALIA, EUROPA, FUORI].filter((l) => l.includes(r)).length > 1);
      verifica("12c) ogni valore di regione nei dati (" + valori.length + ") e' classificato europeo o extraeuropeo, una volta sola",
        nonClassificati.length === 0 && doppi.length === 0, "non classificati: " + JSON.stringify(nonClassificati) + " doppi: " + JSON.stringify(doppi));
      verifica("12c) gli Escape sono tutti in Europa", ESCAPE.every((k) => europea(ctxDati.__T.escape[k].regione)), "");
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondi(contesto);
      await pagina.goto(BASE + "/index.html", { waitUntil: "networkidle" });
      await pagina.click("#conc-bottone");
      await pagina.click('.conc-opzione[data-tipo="ispira"]');
      await pagina.click('[data-durata="weekend"]');
      await pagina.waitForSelector(".conc-luogo", { timeout: 15000 });
      const elencoPagina = await pagina.evaluate(() => localitaFineSettimana().map((l) => ({
        chiave: l.chiave, regione: l.regione, regioni: Array.from(new Set(l.ristoranti.concat(l.alberghi).map((x) => x.regione))),
        citta: Array.from(new Set(l.ristoranti.concat(l.alberghi).map((x) => chiaveCitta(x.citta)))), r: l.ristoranti.length, a: l.alberghi.length })));
      const fuori = elencoPagina.filter((l) => !l.regioni.every(europea));
      const incomplete = elencoPagina.filter((l) => l.r < 1 || l.a < 1 || l.citta.length !== 1 || "luogo:" + l.citta[0] !== l.chiave);
      const chiaviPagina = elencoPagina.map((l) => l.chiave.slice(6)).sort();
      const chiaviAttese = [...LOCALITA].sort();
      verifica("12c) elenco completo: " + elencoPagina.length + " localita' estraibili = " + chiaviAttese.length + " contate dai dati (su " + TUTTE.length + " prima del filtro)",
        JSON.stringify(chiaviPagina) === JSON.stringify(chiaviAttese), "in piu': " + chiaviPagina.filter((k) => !LOCALITA.has(k)).join(",") + " mancanti: " + chiaviAttese.filter((k) => !chiaviPagina.includes(k)).join(","));
      verifica("12c) elenco completo: nessuna localita' fuori d'Europa", fuori.length === 0, JSON.stringify(fuori));
      verifica("12c) elenco completo: ogni localita' ha almeno un ristorante e un albergo della stessa citta'", incomplete.length === 0, JSON.stringify(incomplete));
      const esclusi = TUTTE.filter((k) => !LOCALITA.has(k));
      verifica("12c) escluse dal filtro solo localita' con regione extraeuropea (" + esclusi.join(", ") + ")",
        esclusi.length > 0 && esclusi.every((k) => [...regionePer.get(k)].some((r) => FUORI.includes(r))), "");
      verifica("12c) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 12a) fine settimana: 150 proposte di fila
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondi(contesto);
      const richieste = [];
      pagina.on("request", (r) => { const m = r.url().match(/\/(guida|hotel|itinerari|escape)\.js(\?|$)/); if (m) richieste.push(m[1]); });
      await pagina.goto(BASE + "/index.html", { waitUntil: "networkidle" });
      verifica("12a) index.html: nessun file di dati all'apertura", richieste.length === 0, JSON.stringify(richieste));
      await pagina.click("#conc-bottone");
      const primo = await pagina.evaluate(() => {
        const b = document.querySelector('.conc-opzione[data-tipo="ispira"]');
        const altri = Array.from(document.querySelectorAll(".conc-opzioni .conc-opzione")).map((x) => x.dataset.tipo);
        return { c: !!b, testo: b ? b.textContent : "", primo: b && b.compareDocumentPosition(document.querySelector(".conc-opzioni")) & Node.DOCUMENT_POSITION_FOLLOWING, altri };
      });
      verifica("12a) primo passo: «Lasciati ispirare» sopra le quattro scelte di sempre", primo.c && primo.testo.includes("Lasciati ispirare") && !!primo.primo && JSON.stringify(primo.altri) === JSON.stringify(["ristorante", "albergo", "itinerario", "escape"]), JSON.stringify(primo));
      await pagina.click('.conc-opzione[data-tipo="ispira"]');
      const domanda = await pagina.evaluate(() => Array.from(document.querySelectorAll("#conc-corpo [data-durata]")).map((b) => b.textContent));
      verifica("12a) una sola domanda con due risposte", JSON.stringify(domanda) === JSON.stringify(["🧳Un fine settimana", "🗺️Più giorni"]), JSON.stringify(domanda));
      verifica("12a) nessun file di dati prima della risposta", richieste.length === 0, JSON.stringify(richieste));
      await pagina.click('[data-durata="weekend"]');
      await pagina.waitForSelector(".conc-luogo", { timeout: 15000 });
      verifica("12a) dopo «Un fine settimana»: guida.js, hotel.js ed escape.js, non itinerari.js",
        ["guida", "hotel", "escape"].every((f) => richieste.includes(f)) && !richieste.includes("itinerari"), JSON.stringify(richieste));
      let prima = null, ripetute = 0, sbagliate = [], luoghi = 0, escape = 0, conTutti = 0, oltre3 = 0;
      const viste = new Set();
      for (let i = 0; i < 150; i++) {
        const p = await leggiProposta(pagina);
        if (p.chiave === prima) ripetute++;
        prima = p.chiave; viste.add(p.chiave);
        if (p.chiave && p.chiave.startsWith("luogo:")) {
          luoghi++;
          const k = p.chiave.slice(6), nA = albergiPer.get(k) || 0;
          const okLuogo = LOCALITA.has(k) && p.rist.length >= 1 && p.rist.length <= 3 && p.alb.length >= 1 && p.alb.length === Math.min(3, nA) &&
            p.rist.concat(p.alb).every((c) => chiave(c) === k);
          const okTutti = nA > 3 ? p.tutti === "hotel.html?citta=" + encodeURIComponent(DATI_HOTEL.find((h) => chiave(h.citta) === k).citta) : p.tutti === null;
          if (nA > 3) { oltre3++; if (okTutti) conTutti++; }
          if (!okLuogo || !okTutti) sbagliate.push(JSON.stringify(p));
        } else if (p.chiave && p.chiave.startsWith("escape:")) {
          escape++;
          const slug = p.chiave.slice(7);
          if (!ESCAPE.includes(slug) || p.schede !== 1 || p.link[0] !== "escape.html?e=" + encodeURIComponent(slug)) sbagliate.push(JSON.stringify(p));
        } else sbagliate.push(JSON.stringify(p));
        await pagina.click("#conc-corpo .conc-altra");
      }
      verifica("12a) 150 proposte: ogni localita' ha da 1 a 3 ristoranti e da 1 a 3 alberghi della stessa citta' (o e' un Escape valido)", sbagliate.length === 0, sbagliate.slice(0, 3).join(" || "));
      verifica("12a) 150 proposte: nessuna ripetizione immediata", ripetute === 0, "ripetute: " + ripetute);
      verifica("12a) 150 proposte: escono sia localita' (" + luoghi + ") sia Escape (" + escape + "), " + viste.size + " diverse", luoghi > 0 && escape > 0 && viste.size > 40, "");
      verifica("12a) con piu' di 3 alberghi c'e' il link a hotel.html?citta= (" + conTutti + " su " + oltre3 + ")", conTutti === oltre3, "");
      await pagina.click("#conc-corpo .conc-indietro");
      const t1 = await pagina.textContent("#conc-corpo .conc-titolo");
      await pagina.click("#conc-corpo .conc-indietro");
      const t2 = await pagina.evaluate(() => !!document.querySelector('.conc-opzione[data-tipo="ispira"]'));
      verifica("12a) indietro: dalla proposta alla domanda, poi al primo passo", t1 === "Quanto tempo hai?" && t2, "t1=" + t1);
      verifica("12a) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }

    // 12b) piu' giorni: solo itinerari.js, un itinerario pubblicato, mai lo stesso due volte di fila
    {
      const { contesto, pagina, erroriConsole } = await nuovoContesto(browser);
      await nascondi(contesto);
      const richieste = [];
      pagina.on("request", (r) => { const m = r.url().match(/\/(guida|hotel|itinerari|escape)\.js(\?|$)/); if (m) richieste.push(m[1]); });
      await pagina.goto(BASE + "/index.html", { waitUntil: "networkidle" });
      await pagina.click("#conc-bottone");
      await pagina.click('.conc-opzione[data-tipo="ispira"]');
      await pagina.click('[data-durata="settimana"]');
      await pagina.waitForSelector(".conc-luogo", { timeout: 15000 });
      verifica("12b) dopo «Più giorni»: solo itinerari.js", JSON.stringify(richieste) === JSON.stringify(["itinerari"]), JSON.stringify(richieste));
      let prima = null, ripetute = 0; const sbagliate = []; const viste = new Set();
      for (let i = 0; i < 40; i++) {
        const p = await leggiProposta(pagina);
        if (p.chiave === prima) ripetute++;
        prima = p.chiave; viste.add(p.chiave);
        const slug = (p.chiave || "").replace(/^itinerario:/, "");
        if (!(p.chiave || "").startsWith("itinerario:") || !ITINERARI.includes(slug) || p.schede !== 1 || p.link[0] !== "itinerario.html?i=" + encodeURIComponent(slug)) sbagliate.push(JSON.stringify(p));
        await pagina.click("#conc-corpo .conc-altra");
      }
      verifica("12b) 40 proposte: sempre un itinerario pubblicato con la sua scheda", sbagliate.length === 0, sbagliate.slice(0, 3).join(" || "));
      verifica("12b) 40 proposte: nessuna ripetizione immediata (" + viste.size + " diversi su " + ITINERARI.length + ")", ripetute === 0 && viste.size > 1, "ripetute: " + ripetute);
      verifica("12b) nessun errore console", erroriConsole.length === 0, erroriConsole.join(" | "));
      await contesto.close();
    }
  }

  await browser.close();
  console.log("");
  console.log("Asserzioni: " + ok + " superate, " + falliti + " fallite.");
  const iubendaInRete = rapportoIubenda();
  process.exit((falliti > 0) || iubendaInRete ? 1 : 0);
})();
