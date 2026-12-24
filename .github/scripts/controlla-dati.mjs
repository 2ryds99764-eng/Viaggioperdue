// Controllo di coerenza dei dati del sito (hotel.js, guida.js, dati.js, itinerari.js).
// Node, ES module, nessuna dipendenza esterna.

import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { costruisciBloccoHero, estraiBloccoAttuale, costruisciPreloadHero, estraiPreloadAttuale } from "./genera-hero.mjs";
import {
  PAGINE as PAGINE_COPERTINA,
  estraiBloccoCld,
  estraiBloccoRitaglio,
  mappaCopertine,
  storiePrestoOnline,
  costruisciBloccoCopertina,
  estraiBlocco as estraiBloccoCopertina,
} from "./genera-copertine.mjs";

// Schede già verificate a mano (su Apple Mappe) nonostante il controllo
// automatico le segnali: non devono più produrre gli avvisi sulle mappe
// (controllo 1 "stesso campo mappa" e controllo 4 "mappe a rischio").
const ECCEZIONI_VERIFICATE = {
  "Il Pellicano": "verificato su Apple Mappe il 3 novembre 2026",
  "Pardini's Hermitage": "verificato su Apple Mappe il 3 novembre 2026",
  "Kyrimai": "verificato su Apple Mappe il 3 novembre 2026",
  "Taverna Takis": "verificato su Apple Mappe il 3 novembre 2026",
  "Trattoria al Cacciatore - La Subida": "verificato su Apple Mappe il 3 novembre 2026",
  "Osteria La Preda - La Subida": "verificato su Apple Mappe il 3 novembre 2026",
  "Grand Hotel Quellenhof": "verificato su Apple Mappe il 3 novembre 2026",
  "Grand Hotel Hof Ragaz": "verificato su Apple Mappe il 3 novembre 2026",
  "La Grande Table Marocaine": "verificato su Apple Mappe il 3 novembre 2026",
  "Sesamo": "verificato su Apple Mappe il 3 novembre 2026",
  "Pirgos Mavromichali": "verificato su Apple Mappe il 3 novembre 2026",
  "Tarsia Homes & Suites": "verificato su Apple Mappe il 3 novembre 2026",
  "Castella Loutro": "verificato su Apple Mappe il 3 novembre 2026",
  "Spondi": "verificato su Apple Mappe il 3 novembre 2026",
  "Borgo Santo Pietro": "verificato su Apple Mappe il 4 novembre 2026",
  "Stella Maris": "verificato su Apple Mappe il 4 novembre 2026",
  "Casa Colonica": "verificato su Apple Mappe il 4 novembre 2026",
  "Oasi Val Pisani": "verificato su Apple Mappe il 4 novembre 2026",
  "La Rosa Bianca": "verificato su Apple Mappe il 4 novembre 2026",
};

const ERRORI = [];
const AVVISI = [];

function errore(scheda, motivo) {
  ERRORI.push(`ERRORE [${scheda}] ${motivo}`);
}
function avviso(scheda, motivo) {
  AVVISI.push(`AVVISO [${scheda}] ${motivo}`);
}

function normalizza(s) {
  return (s || "")
    .toString()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// ---------------------------------------------------------------------------
// Caricamento dati: eseguiamo i file testo-per-testo in un contesto vm
// condiviso, con window=globalThis del contesto, così gli script che
// referenziano window.HOTEL ecc. (come itinerari.js fa con T42) funzionano
// come nel browser. Le dichiarazioni "var" si attaccano da sole al contesto;
// le "const" (T42 in dati.js) no, quindi le recuperiamo con un'espressione
// finale aggiunta in coda al testo e le assegniamo a mano al contesto.
// ---------------------------------------------------------------------------

const sandbox = {};
sandbox.window = sandbox;
const contesto = vm.createContext(sandbox);

function eseguiFile(file, espressioneFinale) {
  const codice = fs.readFileSync(file, "utf8");
  const script = new vm.Script(codice + "\n;\n(" + espressioneFinale + ");", { filename: file });
  return script.runInContext(contesto);
}

const T42 = eseguiFile("dati.js", "T42");
sandbox.T42 = T42;
// per il controllo 17: dopo il solo dati.js, T42.storie non deve esistere
const STORIE_IN_DATI = Object.prototype.hasOwnProperty.call(T42, "storie");
eseguiFile("storie.js", "T42"); // storie.js aggiunge T42.storie

const datiHotel = eseguiFile("hotel.js", "({HOTEL, HOTEL_PROVCITTA})");
sandbox.HOTEL = datiHotel.HOTEL;
sandbox.HOTEL_PROVCITTA = datiHotel.HOTEL_PROVCITTA;

const datiGuida = eseguiFile("guida.js", "({GUIDA, GUIDA_REGPROV})");
sandbox.GUIDA = datiGuida.GUIDA;
sandbox.GUIDA_REGPROV = datiGuida.GUIDA_REGPROV;

eseguiFile("itinerari.js", "T42"); // itinerari.js muta T42.itinerari in place
eseguiFile("escape.js", "T42"); // escape.js muta T42.escape in place (richiesto solo per il controllo 7 sulla sitemap)

const HOTEL = sandbox.HOTEL;
const GUIDA = sandbox.GUIDA;
const ITINERARI = sandbox.T42.itinerari || {};

console.log(
  `Dati caricati: HOTEL=${HOTEL.length} voci, GUIDA=${GUIDA.length} voci, itinerari=${Object.keys(ITINERARI).length}.`
);

// ---------------------------------------------------------------------------
// 1) Doppioni in HOTEL e in GUIDA
// ---------------------------------------------------------------------------

function controllaDoppioni(elenco, etichetta) {
  const perNomeCitta = new Map();
  const perMappa = new Map();

  elenco.forEach((r) => {
    const chiaveNomeCitta = normalizza(r.nome) + "|" + normalizza(r.citta);
    if (!perNomeCitta.has(chiaveNomeCitta)) perNomeCitta.set(chiaveNomeCitta, []);
    perNomeCitta.get(chiaveNomeCitta).push(r);

    if (r.mappa && !ECCEZIONI_VERIFICATE[r.nome]) {
      if (!perMappa.has(r.mappa)) perMappa.set(r.mappa, []);
      perMappa.get(r.mappa).push(r);
    }
  });

  for (const gruppo of perNomeCitta.values()) {
    if (gruppo.length > 1) {
      for (let i = 1; i < gruppo.length; i++) {
        errore(
          etichetta,
          `doppione: "${gruppo[0].nome}" e "${gruppo[i].nome}" hanno lo stesso nome e la stessa città (${gruppo[0].citta})`
        );
      }
    }
  }

  for (const [mappa, gruppo] of perMappa.entries()) {
    const nomiDistinti = [...new Set(gruppo.map((r) => normalizza(r.nome)))];
    if (nomiDistinti.length > 1) {
      const nomiOriginali = [...new Set(gruppo.map((r) => r.nome))];
      avviso(etichetta, `stesso campo mappa ("${mappa}") per nomi diversi: ${nomiOriginali.join(", ")}`);
    }
  }
}

controllaDoppioni(HOTEL, "HOTEL");
controllaDoppioni(GUIDA, "GUIDA");

// ---------------------------------------------------------------------------
// 2) Campi obbligatori e formati
// ---------------------------------------------------------------------------

function controllaCampi(elenco, etichetta) {
  elenco.forEach((r, i) => {
    const id = r.nome || `#${i}`;
    if (!r.nome) errore(etichetta, `${id}: campo "nome" mancante`);
    if (!r.regione) errore(etichetta, `${id}: campo "regione" mancante`);
    if (!r.mappa) errore(etichetta, `${id}: campo "mappa" mancante`);

    if (r.tel && !/^\+\d/.test(r.tel)) {
      avviso(etichetta, `${id}: tel "${r.tel}" non comincia con + e cifre`);
    }
    if (r.email && !r.email.includes("@")) {
      avviso(etichetta, `${id}: email "${r.email}" senza @`);
    }
    if (r.web && !/^https?:\/\//.test(r.web)) {
      avviso(etichetta, `${id}: web "${r.web}" non comincia con http`);
    }
  });
}

controllaCampi(HOTEL, "HOTEL");
controllaCampi(GUIDA, "GUIDA");

// ---------------------------------------------------------------------------
// 3) Itinerari: coerenza con HOTEL/GUIDA e formati
// ---------------------------------------------------------------------------

const hotelPerNome = new Set(HOTEL.map((h) => h.nome));
const guidaPerNome = new Set(GUIDA.map((g) => g.nome));
const reCoord = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/;

for (const [chiave, it] of Object.entries(ITINERARI)) {
  const schedaIt = `itinerario:${chiave}`;

  if (!it.copertina || !/^https:\/\//.test(it.copertina)) {
    errore(schedaIt, `copertina mancante o non https: ${JSON.stringify(it.copertina)}`);
  }

  (it.taccuino?.dormire || []).forEach((zona) => {
    (zona.strutture || []).forEach((s) => {
      if (!hotelPerNome.has(s.nome)) {
        avviso(schedaIt, `taccuino.dormire (${zona.zona}): "${s.nome}" albergo senza scheda in hotel.js (il sito web non viene collegato)`);
      }
    });
  });

  (it.giorni || []).forEach((g) => {
    const etichettaGiorno = `${schedaIt} / ${g.label || "?"}`;

    (g.ristoranti || []).forEach((nomeRist) => {
      if (!guidaPerNome.has(nomeRist)) {
        errore(etichettaGiorno, `ristorante "${nomeRist}" non trovato in GUIDA`);
      }
    });

    (g.luoghi || []).forEach((l) => {
      if (typeof l === "string") {
        if (!hotelPerNome.has(l)) {
          errore(etichettaGiorno, `luogo (nome albergo) "${l}" non trovato in HOTEL`);
        }
      } else if (l && typeof l === "object") {
        if (!l.nome) errore(etichettaGiorno, `luogo oggetto senza "nome": ${JSON.stringify(l)}`);
        if (!l.mappa) errore(etichettaGiorno, `luogo "${l.nome || "?"}" senza "mappa"`);
        const haLat = typeof l.lat === "number";
        const haLng = typeof l.lng === "number";
        const latPresente = l.lat !== undefined;
        const lngPresente = l.lng !== undefined;
        if (latPresente !== lngPresente) {
          errore(etichettaGiorno, `luogo "${l.nome || "?"}": lat/lng presenti solo in parte`);
        } else if (latPresente && lngPresente && !(haLat && haLng)) {
          errore(etichettaGiorno, `luogo "${l.nome || "?"}": lat/lng presenti ma non numeri`);
        }
      } else {
        errore(etichettaGiorno, `voce "luoghi" non valida: ${JSON.stringify(l)}`);
      }
    });

    (g.tragitti || []).forEach((t) => {
      ["daMappa", "aMappa"].forEach((campo) => {
        if (t[campo] !== undefined && !reCoord.test(t[campo])) {
          errore(etichettaGiorno, `tragitto "${t.da} → ${t.a}": ${campo} "${t[campo]}" non ha forma "lat,lng"`);
        }
      });
    });
  });
}

// ---------------------------------------------------------------------------
// 4) Mappe a rischio (AVVISO)
// ---------------------------------------------------------------------------

const REGIONI_ITALIANE = new Set([
  "Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna",
  "Friuli-Venezia Giulia", "Lazio", "Liguria", "Lombardia", "Marche",
  "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana",
  "Trentino-Alto Adige", "Umbria", "Valle d'Aosta", "Veneto",
]);

const SIGLE_PROVINCIA_AMBIGUE = new Set([
  "AL", "AT", "BA", "BG", "BR", "CA", "CH", "CR", "CZ", "FR", "GE", "GR",
  "IM", "IS", "LI", "LT", "LU", "MC", "ME", "NA", "NO", "PE", "PL", "PT",
  "RO", "SA", "SI", "TO", "TR", "VA",
]);

const PAROLE_INDIRIZZO = /\b(Via|Viale|Piazza|Corso|Strada|Largo|Localit[aà]|Borgo|Contrada)\b/i;
const PAROLE_DESCRITTIVE_INIZIALI = /^(Sul|Sulla|Nel|Nella|Vicino|Dentro)\b/;

function controllaMappeARischio(elenco, etichetta) {
  elenco.forEach((r) => {
    if (!r.mappa || typeof r.mappa !== "string") return;
    if (ECCEZIONI_VERIFICATE[r.nome]) return;
    const id = r.nome || "?";
    const mappa = r.mappa;
    const pezzi = mappa.split(",").map((p) => p.trim());
    const ultimo = pezzi[pezzi.length - 1];
    const eItaliana = REGIONI_ITALIANE.has(r.regione);

    if (!eItaliana) {
      if (SIGLE_PROVINCIA_AMBIGUE.has(ultimo)) {
        avviso(
          etichetta,
          `${id}: mappa "${mappa}" (regione estera "${r.regione}") finisce con la sigla "${ultimo}", che è anche una sigla di provincia italiana: sigla estera ambigua`
        );
      }
    } else {
      const haCifre = /\d/.test(mappa);
      const haParolaIndirizzo = PAROLE_INDIRIZZO.test(mappa);
      if (!haCifre && !haParolaIndirizzo && SIGLE_PROVINCIA_AMBIGUE.has(ultimo)) {
        avviso(
          etichetta,
          `${id}: mappa "${mappa}" è "solo località" e finisce con la sigla ambigua "${ultimo}"`
        );
      }
    }

    // Controlli generali, su tutti i record (italiani ed esteri):
    if (PAROLE_DESCRITTIVE_INIZIALI.test(mappa)) {
      avviso(etichetta, `${id}: mappa "${mappa}" comincia con una frase descrittiva, non un indirizzo`);
    }
    if (/\bMani\b/.test(mappa)) {
      avviso(etichetta, `${id}: mappa "${mappa}" contiene la parola "Mani" (rischio di query ambigua)`);
    }
    if (mappa.length < 8) {
      avviso(etichetta, `${id}: mappa "${mappa}" è più corta di 8 caratteri`);
    }
  });
}

controllaMappeARischio(HOTEL, "HOTEL");
controllaMappeARischio(GUIDA, "GUIDA");

// ---------------------------------------------------------------------------
// 5) Simboli: ogni emoji nelle note deve avere un'etichetta in motore.js
// ---------------------------------------------------------------------------

const motoreSrc = fs.readFileSync("motore.js", "utf8");

const ETICHETTE_RISTORANTE = new Map();
{
  const m = motoreSrc.match(/const\s+ETICHETTE_SIMBOLO_RISTORANTE\s*=\s*\{([^;]*?)\};/s);
  if (m) {
    const reCoppia = /"([^"]+)"\s*:\s*"([^"]+)"/g;
    let mc;
    while ((mc = reCoppia.exec(m[1]))) {
      ETICHETTE_RISTORANTE.set(mc[1].replace(/️/g, ""), mc[2]);
    }
  }
}

const ETICHETTE_ALBERGO = new Map();
{
  const m = motoreSrc.match(/const\s+SIMBOLI_ALBERGO\s*=\s*\[([^\]]*?)\];/s);
  if (m) {
    const reCoppia = /\{\s*v:\s*"([^"]+)"\s*,\s*t:\s*"([^"]+)"\s*\}/g;
    let mc;
    while ((mc = reCoppia.exec(m[1]))) {
      ETICHETTE_ALBERGO.set(mc[1].replace(/️/g, ""), mc[2]);
    }
  }
}

console.log(
  `\nEtichette simbolo trovate in motore.js: ETICHETTE_SIMBOLO_RISTORANTE=${ETICHETTE_RISTORANTE.size}, SIMBOLI_ALBERGO=${ETICHETTE_ALBERGO.size}.`
);

function pittogrammi(testo) {
  return (testo || "").toString().match(/\p{Extended_Pictographic}️?/gu) || [];
}

function controllaSimboli(elenco, etichetta, mappaEtichette) {
  elenco.forEach((r) => {
    const id = r.nome || "?";
    pittogrammi(r.note).forEach((s) => {
      const chiave = s.replace(/️/g, "");
      if (!mappaEtichette.has(chiave)) {
        avviso(etichetta, `${id}: simbolo "${s}" nelle note senza etichetta in motore.js`);
      }
    });
  });
}

controllaSimboli(GUIDA, "GUIDA", ETICHETTE_RISTORANTE);
controllaSimboli(HOTEL, "HOTEL", ETICHETTE_ALBERGO);

// ---------------------------------------------------------------------------
// 6) Crediti fotografici per le copertine Unsplash degli itinerari
// ---------------------------------------------------------------------------

for (const [chiave, it] of Object.entries(ITINERARI)) {
  if (it.copertina && /unsplash/i.test(it.copertina)) {
    if (!it.copertinaCredito) {
      avviso(`itinerario:${chiave}`, `copertina Unsplash senza "copertinaCredito"`);
    }
    if (!it.copertinaCreditoUrl) {
      avviso(`itinerario:${chiave}`, `copertina Unsplash senza "copertinaCreditoUrl"`);
    }
  }
}

// ---------------------------------------------------------------------------
// 7) Sitemap: pagine attese che potrebbero mancare
// ---------------------------------------------------------------------------

const BASE_SITO = "https://www.viaggioperdue.com/";
const sitemapTxt = fs.readFileSync("sitemap.xml", "utf8");
const LOC_SITEMAP = new Set(
  (sitemapTxt.match(/<loc>([^<]*)<\/loc>/g) || []).map((l) => l.replace(/<\/?loc>/g, ""))
);

function controllaSitemap(url, descrizione) {
  if (!LOC_SITEMAP.has(url)) {
    avviso("sitemap", `manca ${descrizione}: ${url}`);
  }
}

// Queste pagine esistono solo come modello con un parametro: non ha senso
// controllarle "nude" (senza parametro), controlliamo invece le loro voci
// parametrizzate più sotto.
const PAGINE_SOLO_CON_PARAMETRO = new Set([
  "categoria.html", "storia.html", "itinerario.html", "escape.html",
]);

fs
  .readdirSync(".")
  .filter((f) => f.endsWith(".html") && f !== "coming-soon.html" && !PAGINE_SOLO_CON_PARAMETRO.has(f))
  .forEach((f) => {
    const url = f === "index.html" ? BASE_SITO : BASE_SITO + f;
    controllaSitemap(url, `pagina di primo livello "${f}"`);
  });

Object.keys(ITINERARI).forEach((chiave) => {
  controllaSitemap(BASE_SITO + "itinerario.html?i=" + chiave, `itinerario "${chiave}"`);
});

Object.keys(sandbox.T42.storie || {}).forEach((chiave) => {
  controllaSitemap(BASE_SITO + "storia.html?s=" + chiave, `storia "${chiave}"`);
});

(sandbox.T42.categorie || []).forEach((cat) => {
  controllaSitemap(BASE_SITO + "categoria.html?c=" + cat.id, `categoria "${cat.id}"`);
});

Object.keys(sandbox.T42.escape || {}).forEach((chiave) => {
  controllaSitemap(BASE_SITO + "escape.html?e=" + chiave, `escape "${chiave}"`);
});

// ---------------------------------------------------------------------------
// 8) Immagini Cloudinary, solo con --rete
// ---------------------------------------------------------------------------

const CONTROLLA_RETE = process.argv.includes("--rete");
const MOSTRA_TUTTO = process.argv.includes("--tutto");

function raccogliCloudinary(valore, insieme, visti) {
  if (valore == null) return;
  if (typeof valore === "string") {
    if (/^https:\/\/res\.cloudinary\.com\//.test(valore)) insieme.add(valore);
    return;
  }
  if (typeof valore !== "object") return;
  if (visti.has(valore)) return;
  visti.add(valore);
  if (Array.isArray(valore)) {
    valore.forEach((v) => raccogliCloudinary(v, insieme, visti));
    return;
  }
  for (const k in valore) raccogliCloudinary(valore[k], insieme, visti);
}

async function controlloImmaginiCloudinary() {
  if (!CONTROLLA_RETE) {
    console.log("\n8) Immagini Cloudinary: saltato (lancia con --rete per eseguirlo).");
    return;
  }

  const insieme = new Set();
  const visti = new Set();
  raccogliCloudinary(sandbox.T42, insieme, visti);
  raccogliCloudinary(HOTEL, insieme, visti);
  raccogliCloudinary(GUIDA, insieme, visti);

  const lista = Array.from(insieme).sort();
  console.log(`\n8) Immagini Cloudinary: ${lista.length} URL distinti, controllo via rete...`);

  for (const url of lista) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (res.status !== 200) {
        avviso("immagini", `${url}: stato HTTP ${res.status}`);
      }
      const lunghezza = res.headers.get("content-length");
      if (lunghezza && Number(lunghezza) > 1.5 * 1024 * 1024) {
        avviso("immagini", `${url}: ${Number(lunghezza)} byte, supera 1,5 MB`);
      }
    } catch (e) {
      avviso("immagini", `${url}: richiesta HEAD fallita (${e.message})`);
    }
    if (!url.includes("f_auto")) {
      avviso("immagini", `${url}: manca f_auto nell'URL`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }
}

await controlloImmaginiCloudinary();

// ---------------------------------------------------------------------------
// 9) Telefoni con parentesi o che non cominciano con "+" (AVVISO)
// ---------------------------------------------------------------------------

function controllaTelefoniParentesi(elenco, etichetta) {
  elenco.forEach((r) => {
    const id = r.nome || "?";
    if (r.tel && (/[()]/.test(r.tel) || !r.tel.startsWith("+"))) {
      avviso(etichetta, `${id}: tel "${r.tel}" contiene parentesi o non comincia con +`);
    }
  });
}

controllaTelefoniParentesi(HOTEL, "HOTEL");
controllaTelefoniParentesi(GUIDA, "GUIDA");

// ---------------------------------------------------------------------------
// 10) Email non valide per forma (ERRORE)
// ---------------------------------------------------------------------------

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function controllaFormaEmail(elenco, etichetta) {
  elenco.forEach((r) => {
    const id = r.nome || "?";
    if (r.email && !RE_EMAIL.test(r.email)) {
      errore(etichetta, `${id}: email "${r.email}" non valida per forma`);
    }
  });
}

controllaFormaEmail(HOTEL, "HOTEL");
controllaFormaEmail(GUIDA, "GUIDA");

// ---------------------------------------------------------------------------
// 11) Intestazione di index.html coerente con dati.js (ERRORE)
// ---------------------------------------------------------------------------

{
  const bloccoAtteso = costruisciBloccoHero(T42.sito);
  const contenutoIndex = fs.readFileSync("index.html", "utf8");
  const bloccoAttuale = estraiBloccoAttuale(contenutoIndex);
  if (bloccoAttuale !== bloccoAtteso) {
    errore("home", "intestazione di index.html non coerente con dati.js: lancia node .github/scripts/genera-hero.mjs");
  }
  /* preload della prima foto della copertina: stesso indirizzo dello sfondo (blocchi CLD e COPERTINAHOME di motore.js) */
  if (estraiPreloadAttuale(contenutoIndex) !== costruisciPreloadHero(T42.sito)) {
    errore("home", "preload della copertina di index.html non coerente con dati.js e motore.js: lancia node .github/scripts/genera-hero.mjs");
  }
}

// ---------------------------------------------------------------------------
// 12) Preload delle copertine (storia/itinerario/escape) coerente con i dati (ERRORE)
// ---------------------------------------------------------------------------

{
  const bloccoCld = estraiBloccoCld();
  const mappe = mappaCopertine(T42);

  // (a) il blocco scritto in ciascuna pagina coincide con quello generato
  Object.keys(PAGINE_COPERTINA).forEach(function (tipo) {
    const { file, param } = PAGINE_COPERTINA[tipo];
    const nomeFile = file.split("/").pop();
    const bloccoAtteso = costruisciBloccoCopertina(mappe[tipo], param, bloccoCld);
    const contenuto = fs.readFileSync(file, "utf8");
    const bloccoAttuale = estraiBloccoCopertina(contenuto);
    if (bloccoAttuale !== bloccoAtteso) {
      errore("copertine", "copertine di " + nomeFile + " non coerenti: lancia node .github/scripts/genera-copertine.mjs");
    }
  });

  // (b) guardia di coerenza con motore.js: le tre funzioni devono ancora usare
  // le stesse larghezze e lo stesso "sizes" che genera-copertine.mjs riproduce
  const motoreSrc = fs.readFileSync("motore.js", "utf8");
  function corpoFunzione(nome) {
    const inizio = motoreSrc.indexOf("function " + nome + "(");
    if (inizio === -1) return null;
    const prossima = motoreSrc.indexOf("\nfunction ", inizio + 1);
    return motoreSrc.slice(inizio, prossima === -1 ? undefined : prossima);
  }
  const RE_CLDSRCSET = /cldSrcset\([^,]+,\s*\[480,\s*800,\s*1200,\s*1600\]\)/;
  const RE_CLD800 = /cld\([^,]+,\s*800\)/;
  const SIZES_ATTESO = 'sizes="(max-width: 760px) 100vw, 704px"';
  ["costruisciStoria", "costruisciItinerario", "costruisciEscape"].forEach(function (nomeFn) {
    const corpo = corpoFunzione(nomeFn);
    if (corpo === null) {
      errore("copertine", "motore.js: non trovo più la funzione " + nomeFn);
      return;
    }
    const ok = RE_CLDSRCSET.test(corpo) && RE_CLD800.test(corpo) && corpo.includes(SIZES_ATTESO);
    if (!ok) {
      errore("copertine", "motore.js ha cambiato larghezze o sizes della copertina: aggiorna genera-copertine.mjs e il preload");
    }
  });
  /* storia: il <picture> usa lo stesso ritaglio, le stesse larghezze e la stessa media del preload */
  {
    const corpo = corpoFunzione("costruisciStoria") || "";
    if (!/cldRitaglioSrcset\([^,]+,\s*\[480,\s*800,\s*1200,\s*1600\]\)/.test(corpo) || !corpo.includes("RITAGLIO_MEDIA")) {
      errore("copertine", "motore.js: costruisciStoria non usa più cldRitaglioSrcset(..., [480, 800, 1200, 1600]) e RITAGLIO_MEDIA come il preload");
    }
  }

  // (c) esecuzione della logica inline (per ogni chiave) in un vm con un finto
  // location.search e un finto document, confrontata con cld()/cldSrcset()
  // calcolati dal generatore sullo stesso indirizzo
  const sandboxCld = {};
  new vm.Script(bloccoCld + "\n" + estraiBloccoRitaglio() + "\n;this.RITAGLIO_MEDIA = RITAGLIO_MEDIA;", { filename: "blocco-cld" }).runInNewContext(sandboxCld);

  function corpoScriptInline(blocco) {
    const i = blocco.indexOf("<script>");
    const f = blocco.indexOf("</script>");
    return blocco.slice(i + "<script>".length, f);
  }

  Object.keys(PAGINE_COPERTINA).forEach(function (tipo) {
    const { param } = PAGINE_COPERTINA[tipo];
    const mappa = mappe[tipo];
    const bloccoPagina = costruisciBloccoCopertina(mappa, param, bloccoCld);
    const corpoInline = corpoScriptInline(bloccoPagina);

    Object.keys(mappa).forEach(function (chiave) {
      const u = mappa[chiave];
      const attesoHref = sandboxCld.cld(u, 800);
      const attesoSrcset = sandboxCld.cldSrcset(u, [480, 800, 1200, 1600]);

      const links = [];
      const sandboxPagina = {
        URLSearchParams,
        location: { search: "?" + param + "=" + encodeURIComponent(chiave) },
        document: {
          createElement: function () {
            const el = { attributi: {} };
            el.setAttribute = function (nome, valore) { el.attributi[nome] = valore; };
            return el;
          },
          head: { appendChild: function (l) { links.push(l); } },
        },
      };
      try {
        new vm.Script(corpoInline, { filename: "inline-" + tipo + "-" + chiave }).runInNewContext(sandboxPagina);
      } catch (e) {
        errore("copertine", tipo + "/" + chiave + ": la logica inline lancia un'eccezione (" + e.message + ")");
        return;
      }
      /* storia: con il ritaglio due preload a media complementari, altrimenti uno */
      const ritaglio = tipo === "storia" ? sandboxCld.cldRitaglioSrcset(u, [480, 800, 1200, 1600]) : null;
      if (links.length !== (ritaglio ? 2 : 1)) {
        errore("copertine", tipo + "/" + chiave + ": preload creati " + links.length + ", attesi " + (ritaglio ? 2 : 1));
        return;
      }
      if (ritaglio) {
        const tel = links[0], media = sandboxCld.RITAGLIO_MEDIA;
        if (tel.attributi.media !== media || tel.attributi.imagesrcset !== ritaglio || tel.href !== sandboxCld.cldRitaglio(u, 800)) {
          errore("copertine", tipo + "/" + chiave + ": preload per i telefoni in verticale diverso dal <picture> (media, imagesrcset o href)");
        }
        if (links[1].attributi.media !== "not all and " + media) {
          errore("copertine", tipo + "/" + chiave + ": il secondo preload non ha la media complementare");
        }
      }
      const link = links[links.length - 1];
      if (link.href !== attesoHref) {
        errore("copertine", tipo + "/" + chiave + ": href del preload (" + link.href + ") diverso da cld(u,800) (" + attesoHref + ")");
      }
      if (link.attributi.imagesrcset !== attesoSrcset) {
        errore("copertine", tipo + "/" + chiave + ": imagesrcset del preload diverso da cldSrcset(u,[480,800,1200,1600])");
      }
    });
  });
}

// ---------------------------------------------------------------------------
// 13) Alias delle localita di ricerca (guida.html/hotel.html) coerenti con i dati
// ---------------------------------------------------------------------------

{
  const motoreSrc = fs.readFileSync("motore.js", "utf8");
  const inizioRicerca = motoreSrc.indexOf("/* RICERCA-INIZIO");
  const fineRicerca = motoreSrc.indexOf("/* RICERCA-FINE */");
  if (inizioRicerca === -1 || fineRicerca === -1) {
    errore("ricerca", "blocco RICERCA-INIZIO/RICERCA-FINE non trovato in motore.js");
  } else {
    const codiceRicerca = motoreSrc.slice(inizioRicerca, fineRicerca + "/* RICERCA-FINE */".length);
    const fabbricaRicerca = new Function(
      codiceRicerca + "\nreturn { normalizza: normalizza, ALIAS_LOCALITA: ALIAS_LOCALITA, aliasLocalita: aliasLocalita };"
    );
    const { normalizza: normalizzaRicerca, ALIAS_LOCALITA, aliasLocalita } = fabbricaRicerca();

    const tuttiIRecord = [...GUIDA, ...HOTEL];
    const localitaTesto = tuttiIRecord.map(function (r) {
      return normalizzaRicerca([r.citta, r.luogo, r.regione].filter(Boolean).join(" "));
    });

    // (a) ogni gruppo di alias deve avere almeno una forma presente nei dati, altrimenti è un alias vecchio
    ALIAS_LOCALITA.forEach(function (gruppo) {
      const presente = gruppo.some(function (forma) {
        return localitaTesto.some(function (testo) { return testo.indexOf(forma) !== -1; });
      });
      if (!presente) {
        errore(
          "ricerca",
          "alias [" + gruppo.join(", ") + "]: nessuna forma del gruppo compare in citta/luogo/regione di GUIDA o HOTEL (alias vecchio?)"
        );
      }
    });

    // (b) AVVISO (non errore) se due città distinte, normalizzate come in guida/hotel, risultano identiche:
    // candidate per un nuovo gruppo di alias, o un errore di grafia nei dati
    const perCittaNormalizzata = new Map();
    tuttiIRecord.forEach(function (r) {
      if (!r.citta) return;
      const norm = normalizzaRicerca(r.citta);
      if (!perCittaNormalizzata.has(norm)) perCittaNormalizzata.set(norm, new Set());
      perCittaNormalizzata.get(norm).add(r.citta);
    });
    perCittaNormalizzata.forEach(function (forme) {
      if (forme.size > 1) {
        avviso("ricerca", "città con grafie diverse ma stessa normalizzazione: " + Array.from(forme).join(" / "));
      }
    });

    // (c) ERRORE: nessun gruppo di alias deve scattare per un record la cui
    // citta/luogo-senza-parentesi/regione non contiene davvero una forma del
    // gruppo come parola intera (verifica indipendente, non la stessa funzione
    // di motore.js: scopre un ritorno accidentale al confronto per sottostringa)
    function parolaInteraIndipendente(testoNormalizzato, forma) {
      const paroleTesto = testoNormalizzato.split(" ");
      const paroleForma = forma.split(" ");
      for (let i = 0; i + paroleForma.length <= paroleTesto.length; i++) {
        let uguale = true;
        for (let j = 0; j < paroleForma.length; j++) {
          if (paroleTesto[i + j] !== paroleForma[j]) { uguale = false; break; }
        }
        if (uguale) return true;
      }
      return false;
    }
    tuttiIRecord.forEach(function (r) {
      const luogoSenzaSigla = (r.luogo || "").replace(/\s*\([^)]*\)\s*/g, " ");
      const testo = normalizzaRicerca([r.citta, luogoSenzaSigla, r.regione].filter(Boolean).join(" "));
      const extra = aliasLocalita(testo);
      if (!extra) return;
      ALIAS_LOCALITA.forEach(function (gruppo) {
        if (extra.indexOf(gruppo.join(" ")) === -1) return;
        const legittimo = gruppo.some(function (forma) { return parolaInteraIndipendente(testo, forma); });
        if (!legittimo) {
          errore(
            "ricerca",
            "alias [" + gruppo.join(", ") + "] applicato a \"" + r.nome + "\" (" + r.citta + "/" + r.regione +
            ") senza che nessuna forma compaia come parola intera: falso positivo"
          );
        }
      });
    });
  }
}

// ---------------------------------------------------------------------------
// 14) Storie: campi necessari alla meta description e agli alt delle foto
//     (descrizioneStoria in motore.js usa titolo, sommario o sottotitolo,
//     luogo della scheda collegata e il primo paragrafo)
// ---------------------------------------------------------------------------

{
  const schedaDiStoria = {};
  (T42.categorie || []).forEach(function (c) {
    ((T42.schede || {})[c.id] || []).forEach(function (v) { if (v.storia) schedaDiStoria[v.storia] = v; });
  });
  Object.keys(T42.storie || {}).forEach(function (chiave) {
    const s = T42.storie[chiave];
    const sc = schedaDiStoria[chiave];
    const etichetta = "storia " + chiave;
    if (!((sc && sc.titolo) || s.titolo)) errore(etichetta, "manca il titolo (né nella scheda collegata né nella storia): niente description né alt");
    if (!((sc && sc.sommario) || s.sottotitolo)) errore(etichetta, "mancano sia il sommario della scheda sia il sottotitolo: la meta description non si può comporre");
    if (!sc) avviso(etichetta, "nessuna scheda collegata (campo storia): description e alt senza luogo");
    else if (!sc.luogo) avviso(etichetta, "scheda senza luogo: description e alt senza luogo");
    if (!(s.paragrafi || []).some(function (p) { return p.indexOf("§") !== 0; })) avviso(etichetta, "nessun paragrafo di testo: la description non può essere allungata con il primo paragrafo");
    /* storia.html non carica itinerari.js: il link «Leggi l'itinerario completo» si
       costruisce dalla sola chiave, quindi l'itinerario deve esistere */
    if (s.itinerarioCollegato && !ITINERARI[s.itinerarioCollegato]) errore(etichetta, "itinerarioCollegato \"" + s.itinerarioCollegato + "\" non esiste in itinerari.js: il link nella storia porterebbe a «Itinerario non trovato»");
  });
  /* itinerario.html non carica storie.js: il link «Leggi anche il racconto di
     viaggio» si costruisce dalla sola chiave, quindi la storia deve esistere */
  Object.keys(ITINERARI).forEach(function (chiave) {
    const rc = ITINERARI[chiave].raccontoCollegato;
    if (rc && !(T42.storie || {})[rc]) errore("itinerario:" + chiave, "raccontoCollegato \"" + rc + "\" non esiste in storie.js: il link porterebbe a «Storia non trovata»");
  });
}

// ---------------------------------------------------------------------------
// 15) File locali (non http) indicati nei dati: devono esistere su disco
//     ERRORE se mancano in una scheda o storia pubblicata; per le «presto
//     online» (stessa nozione di genera-copertine) una sola riga di riepilogo
// ---------------------------------------------------------------------------

{
  const presto = storiePrestoOnline(T42);
  const mancantiPresto = [];
  function verificaFile(valore, dove, inAttesa) {
    if (typeof valore !== "string" || valore.trim() === "" || /^(https?:)?\/\//.test(valore) || /^data:/.test(valore)) return;
    if (fs.existsSync(valore.replace(/^\.?\//, ""))) return;
    if (inAttesa) mancantiPresto.push(valore);
    else errore("file locali", dove + ": il file " + valore + " non esiste (il sito darebbe 404)");
  }
  function verificaElenco(elenco, dove, inAttesa) { (elenco || []).forEach(function (v) { verificaFile(v, dove, inAttesa); }); }

  (T42.categorie || []).forEach(function (c) {
    verificaFile(c.tessera, "categoria " + c.id + " (tessera)", false);
    ((T42.schede || {})[c.id] || []).forEach(function (v) {
      const dove = "scheda «" + v.titolo + "» (" + c.id + ")";
      verificaFile(v.immagine, dove + " immagine", !!v.prestoOnline);
      verificaElenco(v.galleria, dove + " galleria", !!v.prestoOnline);
    });
  });
  Object.keys(T42.storie || {}).forEach(function (k) {
    const s = T42.storie[k];
    verificaFile(s.copertina, "storia " + k + " copertina", presto.has(k));
    verificaElenco(s.copertinaGalleria, "storia " + k + " copertinaGalleria", presto.has(k));
  });
  Object.keys(ITINERARI).forEach(function (k) { verificaFile(ITINERARI[k].copertina, "itinerario " + k + " copertina", false); });
  Object.keys(T42.escape || {}).forEach(function (k) { verificaFile(T42.escape[k].copertina, "escape " + k + " copertina", false); });
  const sito = T42.sito || {};
  ["logo", "logoBianco", "hero"].forEach(function (campo) { verificaFile(sito[campo], "sito " + campo, false); });
  verificaElenco(sito.heroGalleria, "sito heroGalleria", false);
  (sito.sezioni || []).forEach(function (b, i) { verificaFile(b.immagine, "sito sezioni[" + i + "] immagine", false); });

  if (mancantiPresto.length) {
    const unici = [...new Set(mancantiPresto)];
    avviso("file locali", unici.length + " file mancanti solo in schede/storie «presto online» (da aggiungere prima di pubblicarle): " + unici.map(function (f) { return f.replace(/^assets\//, ""); }).join(", "));
  }
}

// ---------------------------------------------------------------------------
// 16) guida.js e hotel.js non devono perdere più di 5 schede rispetto a HEAD
//     (protegge da una sostituzione del file intero con una copia vecchia o
//     da una rigenerazione dagli Excel d'archivio). Un calo voluto si
//     autorizza con T42_CONSENTI_CALO=1.
// ---------------------------------------------------------------------------

{
  const MAX_CALO = 5;
  const consentito = process.env.T42_CONSENTI_CALO === "1";
  function schedeInHead(file, nomeVar) {
    let codice;
    try {
      codice = execFileSync("git", ["show", "HEAD:" + file], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
    } catch (e) {
      return null; // fuori da git, o file non ancora in HEAD
    }
    const sb = {}; sb.window = sb;
    try { return new vm.Script(codice + "\n;\n(" + nomeVar + ");", { filename: "HEAD:" + file }).runInContext(vm.createContext(sb)); } catch (e) { return null; }
  }
  [["guida.js", "GUIDA", GUIDA], ["hotel.js", "HOTEL", HOTEL]].forEach(function ([file, nomeVar, ora]) {
    const prima = schedeInHead(file, nomeVar);
    if (!Array.isArray(prima)) { avviso("calo schede", file + ": impossibile leggere la versione in HEAD, controllo saltato"); return; }
    const calo = prima.length - ora.length;
    if (calo <= MAX_CALO) return;
    const nomiOra = new Set(ora.map(function (v) { return v.nome; }));
    const perse = prima.filter(function (v) { return !nomiOra.has(v.nome); }).map(function (v) { return v.nome; });
    const msg = file + ": " + ora.length + " schede contro " + prima.length + " in HEAD (" + calo + " in meno, massimo " + MAX_CALO + "). Mancano: " + perse.slice(0, 10).join("; ") + (perse.length > 10 ? " … (" + perse.length + " in tutto)" : "");
    if (consentito) avviso("calo schede", msg + " — consentito da T42_CONSENTI_CALO=1");
    else errore("calo schede", msg + ". Se il calo è voluto: T42_CONSENTI_CALO=1 git commit ...");
  });
}

// ---------------------------------------------------------------------------
// 17) Le storie vivono in storie.js: dati.js non deve definire T42.storie
// ---------------------------------------------------------------------------

if (STORIE_IN_DATI) {
  errore("storie in dati.js", "dati.js definisce T42.storie: le storie vanno solo in storie.js (caricato da storia.html). Forse dati.js è stato sostituito da una copia vecchia?");
}

// ---------------------------------------------------------------------------
// 18) Nessun trattino lungo (U+2014) nei valori di stringa dei dati: nel sito si
//     usa il trattino semplice. Si guardano i valori caricati (non i commenti).
// ---------------------------------------------------------------------------

{
  const LUNGO = "\u2014";
  const sorgenti = {};
  function sorgente(file) { return (sorgenti[file] ||= fs.readFileSync(file, "utf8").split("\n")); }
  /* riga del file in cui compare il valore: si cerca un pezzo attorno al trattino */
  function riga(file, valore) {
    const i = valore.indexOf(LUNGO);
    const pezzi = [valore.slice(Math.max(0, i - 15), i + 15), valore.slice(i, i + 12), LUNGO];
    const righe = sorgente(file);
    for (const pezzo of pezzi) {
      const k = righe.findIndex(function (r) { return r.includes(pezzo) && !/^\s*(\/\/|\/\*|\*)/.test(r); });
      if (k !== -1) return k + 1;
    }
    return "?";
  }
  const trovati = [];
  function visita(v, file, nome) {
    if (typeof v === "string") { if (v.includes(LUNGO)) trovati.push({ file, nome, valore: v }); return; }
    if (Array.isArray(v)) { v.forEach(function (x, i) { visita(x, file, nome); }); return; }
    if (v && typeof v === "object") {
      const etichetta = v.nome || v.titolo;
      Object.keys(v).forEach(function (k) { visita(v[k], file, etichetta ? etichetta + "." + k : nome + "." + k); });
    }
  }
  Object.keys(T42).forEach(function (k) {
    const file = k === "storie" ? "storie.js" : k === "itinerari" ? "itinerari.js" : k === "escape" ? "escape.js" : "dati.js";
    if (k === "storie" || k === "itinerari" || k === "escape") Object.keys(T42[k] || {}).forEach(function (c) { visita(T42[k][c], file, k + "." + c); });
    else visita(T42[k], file, k);
  });
  visita(GUIDA, "guida.js", "GUIDA"); visita(sandbox.GUIDA_REGPROV, "guida.js", "GUIDA_REGPROV");
  visita(HOTEL, "hotel.js", "HOTEL"); visita(sandbox.HOTEL_PROVCITTA, "hotel.js", "HOTEL_PROVCITTA");
  if (trovati.length) {
    const elenco = trovati.slice(0, 10).map(function (t) { return t.file + ":" + riga(t.file, t.valore) + " (" + t.nome + ")"; });
    errore("trattino lungo", trovati.length + " valori contengono il trattino lungo «" + LUNGO + "»: usare il trattino semplice «-». Primi: " + elenco.join("; ") + (trovati.length > 10 ? " …" : ""));
  }
}

// ---------------------------------------------------------------------------
// 19) Nessun trattino lungo nei file .html della radice: testo, attributi e
//     stringhe degli script inline; si saltano i commenti HTML, JS e CSS.
//     Forme cercate: il carattere, &mdash; &#8212; &#x2014; e \u2014.
// ---------------------------------------------------------------------------

{
  const RE_LUNGO = /\u2014|&mdash;|&#0*8212;|&#x0*2014;|\\u2014/gi;
  /* sostituisce con spazi i commenti di un pezzo di codice JS o CSS, lasciando
     intatte le stringhe (così "https://" non diventa un commento) e le posizioni */
  function senzaCommentiCodice(codice, js) {
    let out = "", i = 0;
    while (i < codice.length) {
      const c = codice[i], d = codice[i + 1];
      if (js && (c === "'" || c === '"' || c === "`")) {
        let j = i + 1;
        while (j < codice.length && codice[j] !== c) { if (codice[j] === "\\") j++; j++; }
        out += codice.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === "/" && d === "*") { const f = codice.indexOf("*/", i + 2); const fine = f === -1 ? codice.length : f + 2; out += codice.slice(i, fine).replace(/[^\n]/g, " "); i = fine; continue; }
      if (js && c === "/" && d === "/") { const f = codice.indexOf("\n", i); const fine = f === -1 ? codice.length : f; out += " ".repeat(fine - i); i = fine; continue; }
      out += c; i++;
    }
    return out;
  }
  const trovatiHtml = [];
  fs.readdirSync(".").filter(function (f) { return f.endsWith(".html"); }).sort().forEach(function (file) {
    const originale = fs.readFileSync(file, "utf8");
    /* commenti HTML via, poi i commenti dentro <script> e <style>; le posizioni restano uguali */
    let testo = originale.replace(/<!--[\s\S]*?-->/g, function (m) { return m.replace(/[^\n]/g, " "); });
    testo = testo.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, function (m, a, corpo, z) { return a + senzaCommentiCodice(corpo, true) + z; });
    testo = testo.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, function (m, a, corpo, z) { return a + senzaCommentiCodice(corpo, false) + z; });
    let m;
    RE_LUNGO.lastIndex = 0;
    while ((m = RE_LUNGO.exec(testo))) {
      const riga = testo.slice(0, m.index).split("\n").length;
      const attorno = originale.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, " ");
      trovatiHtml.push(file + ":" + riga + " «…" + attorno + "…»");
    }
  });
  if (trovatiHtml.length) {
    errore("trattino lungo", trovatiHtml.length + " trattini lunghi nei file .html (testo, attributi o stringhe degli script): usare il trattino semplice «-». Primi: " + trovatiHtml.slice(0, 10).join("; ") + (trovatiHtml.length > 10 ? " …" : ""));
  }
}

// ---------------------------------------------------------------------------
// 20) Nessun trattino lungo (U+2014) in tutto il contenuto dei file di testo
//     tracciati e pubblicati dal sito (commenti compresi), per esempio
//     LEGGIMI.md, le pagine .html, sitemap.xml, robots.txt, i file .json e .svg.
//     Esclusi solo .github e .githooks (strumenti, non contenuti del sito):
//     tutti gli altri file di testo, codice e commenti compresi, sono controllati.
// ---------------------------------------------------------------------------

{
  const ESTENSIONI_TESTO = /\.(md|txt|xml|json|ya?ml|html|js|css|svg|webmanifest)$/i;
  const NOMI_TESTO = new Set(["CNAME", "robots.txt", ".gitignore", ".nojekyll"]);
  let tracciati = null;
  try {
    tracciati = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean);
  } catch (e) {
    avviso("trattino lungo", "impossibile elencare i file tracciati (git non disponibile): controllo 20 saltato");
  }
  if (tracciati) {
    const trovati = [];
    tracciati
      .filter(function (f) { return !/^\.(github|githooks)\//.test(f) && (ESTENSIONI_TESTO.test(f) || NOMI_TESTO.has(f.split("/").pop())); })
      .forEach(function (f) {
        let testo;
        try { testo = fs.readFileSync(f, "utf8"); } catch (e) { return; }
        const righe = testo.split("\n");
        righe.forEach(function (r, i) {
          const k = r.indexOf("\u2014");
          if (k !== -1) trovati.push(f + ":" + (i + 1) + " «…" + r.slice(Math.max(0, k - 40), k + 40).trim() + "…»");
        });
      });
    if (trovati.length) {
      errore("trattino lungo", trovati.length + " righe con trattino lungo nei file di testo pubblici (commenti compresi): usare il trattino semplice «-». Primi: " + trovati.slice(0, 10).join("; ") + (trovati.length > 10 ? " …" : ""));
    }
  }
}

// 21) Coordinate degli alberghi: chi ha lat o lng deve averli entrambi, numerici
//     e nei limiti (lat fra -90 e 90, lng fra -180 e 180), con nome e citta non
//     vuoti, perché il link di Apple Mappe usa "nome, citta" come etichetta.
HOTEL.forEach((h, i) => {
  if (!("lat" in h) && !("lng" in h)) return;
  const scheda = "HOTEL #" + i + " " + (h.nome || "(senza nome)");
  const numero = (v) => typeof v === "number" && Number.isFinite(v);
  if (!numero(h.lat) || !numero(h.lng)) {
    errore(scheda, "lat e lng devono esserci entrambi e come numeri (trovati lat=" + JSON.stringify(h.lat) + ", lng=" + JSON.stringify(h.lng) + ")");
  } else {
    if (h.lat < -90 || h.lat > 90) errore(scheda, "lat fuori dall'intervallo -90..90: " + h.lat);
    if (h.lng < -180 || h.lng > 180) errore(scheda, "lng fuori dall'intervallo -180..180: " + h.lng);
  }
  if (!(h.nome || "").trim()) errore(scheda, "albergo con coordinate ma senza nome");
  if (!(h.citta || "").trim()) errore(scheda, "albergo con coordinate ma senza citta");
});

// 22) urlMappa esiste in due copie: motore.js e mappa-fix.js. Le pagine caricano
//     mappa-fix.js dopo motore.js, quindi la copia attiva è quella di mappa-fix.js:
//     le due funzioni (firma e corpo) devono restare identiche, a meno di spazi e a capo.
{
  const estraiUrlMappa = (file) => {
    let src = "";
    try { src = fs.readFileSync(file, "utf8"); } catch (e) { return null; }
    const m = src.match(/function urlMappa\s*\([^)]*\)\s*\{[\s\S]*?\n\}/);
    return m ? m[0].replace(/\s+/g, " ").trim() : null;
  };
  const inMotore = estraiUrlMappa("motore.js");
  const inFix = estraiUrlMappa("mappa-fix.js");
  if (!inMotore) errore("urlMappa", "funzione urlMappa non trovata in motore.js");
  if (!inFix) errore("urlMappa", "funzione urlMappa non trovata in mappa-fix.js");
  if (inMotore && inFix && inMotore !== inFix) {
    let k = 0;
    while (k < inMotore.length && inMotore[k] === inFix[k]) k++;
    errore("urlMappa", "le funzioni urlMappa di motore.js e mappa-fix.js sono diverse (prima differenza: motore.js «…" +
      inMotore.slice(Math.max(0, k - 30), k + 30) + "…», mappa-fix.js «…" + inFix.slice(Math.max(0, k - 30), k + 30) + "…»)");
  }
}

// 23) Province e filtro per provincia. Il menu delle province di guida.html e
//     hotel.html viene dalle tabelle scritte a mano GUIDA_REGPROV (guida.js) e
//     HOTEL_PROVCITTA (hotel.js) e il filtro confronta la sigla esatta: una
//     scheda la cui coppia (regione, prov) manca dalla tabella resta invisibile.
//     Una sola segnalazione per scheda, nell'ordine: prov vuota, sigla scritta
//     male (minuscole o spazi), prov diversa da provincia, coppia assente dalla
//     tabella. Le sigle della tabella senza schede sono solo un avviso.
{
  const SIGLA_VALIDA = /^[A-Z0-9]+$/;
  const controllaProvince = (elenco, tabella, etichetta, nomeTabella) => {
    const tab = tabella || {};
    elenco.forEach((r, i) => {
      const scheda = etichetta + " #" + i + " " + (r.nome || "(senza nome)");
      const prov = r.prov;
      if (typeof prov !== "string" || prov.trim() === "") {
        errore(scheda, "prov vuota: la scheda non compare nel filtro per provincia");
      } else if (!SIGLA_VALIDA.test(prov)) {
        errore(scheda, "prov " + JSON.stringify(prov) + " scritta male: solo maiuscole e cifre, senza spazi");
      } else if (prov !== r.provincia) {
        errore(scheda, "prov " + JSON.stringify(prov) + " diversa da provincia " + JSON.stringify(r.provincia));
      } else if (!(tab[r.regione] || []).includes(prov)) {
        errore(scheda, "coppia (" + r.regione + ", " + prov + ") assente da " + nomeTabella + ": la scheda non compare nel filtro per provincia");
      }
    });
    Object.keys(tab).forEach((reg) => {
      (tab[reg] || []).forEach((p) => {
        if (typeof p !== "string" || !SIGLA_VALIDA.test(p)) {
          errore(nomeTabella, reg + ": sigla " + JSON.stringify(p) + " scritta male nella tabella: solo maiuscole e cifre, senza spazi");
        } else if (!elenco.some((r) => r.regione === reg && r.prov === p)) {
          avviso(nomeTabella, reg + ": sigla " + JSON.stringify(p) + " nella tabella senza nessuna scheda");
        }
      });
    });
  };
  controllaProvince(GUIDA, sandbox.GUIDA_REGPROV, "GUIDA", "GUIDA_REGPROV");
  controllaProvince(HOTEL, sandbox.HOTEL_PROVCITTA, "HOTEL", "HOTEL_PROVCITTA");
}

// 24) Una sigla di provincia italiana appartiene a una sola regione: nella stessa
//     tabella (GUIDA_REGPROV o HOTEL_PROVCITTA) non deve comparire sotto due
//     regioni italiane diverse (es. AN sotto Marche e Calabria). Le regioni
//     estere sono escluse, perché lì le sigle si ripetono (GE, GR, GB...).
{
  const REGIONI_ITALIANE = new Set([
    "Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna",
    "Friuli-Venezia Giulia", "Lazio", "Liguria", "Lombardia", "Marche",
    "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana",
    "Trentino-Alto Adige", "Umbria", "Valle d'Aosta", "Veneto",
  ]);
  const siglaSottoPiuRegioni = (tabella, nomeTabella) => {
    const regioniPerSigla = {};
    Object.keys(tabella || {}).forEach((reg) => {
      if (!REGIONI_ITALIANE.has(reg)) return;
      (tabella[reg] || []).forEach((p) => {
        (regioniPerSigla[p] = regioniPerSigla[p] || []).push(reg);
      });
    });
    Object.keys(regioniPerSigla).forEach((p) => {
      const regioni = regioniPerSigla[p];
      if (regioni.length > 1) {
        errore(nomeTabella, "sigla " + JSON.stringify(p) + " sotto più regioni italiane: " + regioni.join(", "));
      }
    });
  };
  siglaSottoPiuRegioni(sandbox.GUIDA_REGPROV, "GUIDA_REGPROV");
  siglaSottoPiuRegioni(sandbox.HOTEL_PROVCITTA, "HOTEL_PROVCITTA");
}

// 25) Nelle schede italiane (ristoranti e alberghi) il luogo, che è il testo
//     visibile sulla scheda, finisce con la sigla della provincia tra
//     parentesi, uguale al campo prov: «Forio d'Ischia (NA)». Le regioni
//     estere sono escluse, perché lì luogo segue altre forme.
{
  const luogoConSigla = (elenco, etichetta) => {
    elenco.forEach((r, i) => {
      if (!REGIONI_ITALIANE.has(r.regione)) return;
      const attesa = "(" + r.prov + ")";
      if (!(r.luogo || "").endsWith(attesa)) {
        errore(etichetta + " #" + i + " " + (r.nome || "(senza nome)"),
          "luogo " + JSON.stringify(r.luogo || "") + " non finisce con " + attesa);
      }
    });
  };
  luogoConSigla(GUIDA, "GUIDA");
  luogoConSigla(HOTEL, "HOTEL");
}

// 26) Una categoria con guidaLink o hotelLink true mostra in testa alla sua
//     pagina un link a guida.html o a hotel.html (costruisciCategoria in
//     motore.js): il file di destinazione deve esistere nel repository.
{
  const DESTINAZIONI = { guidaLink: "guida.html", hotelLink: "hotel.html" };
  (sandbox.T42.categorie || []).forEach((cat) => {
    Object.keys(DESTINAZIONI).forEach((campo) => {
      if (cat[campo] === true && !fs.existsSync(DESTINAZIONI[campo])) {
        errore("categoria " + (cat.id || "(senza id)"),
          campo + " porta a " + DESTINAZIONI[campo] + ", che non esiste nel repository");
      }
    });
  });
}

// 27) Il link «Mappa» di un ristorante cerca «nome, mappa» (etichettaRistorante
//     in motore.js), quindi nelle schede italiane di GUIDA il campo mappa deve
//     essere pulito: finisce con ", <prov>" (la sigla della scheda, maiuscola)
//     e non ha spazi doppi, virgole doppie, né virgola o trattino finale.
{
  GUIDA.forEach((r, i) => {
    if (!REGIONI_ITALIANE.has(r.regione)) return;
    const chi = "GUIDA #" + i + " " + (r.nome || "(senza nome)");
    const mappa = r.mappa || "";
    const prov = r.prov || "";
    if (!prov || prov !== prov.toUpperCase() || !mappa.endsWith(", " + prov)) {
      errore(chi, "mappa " + JSON.stringify(mappa) + " non finisce con \", " + prov + "\" (sigla maiuscola)");
    }
    if (/\s{2,}/.test(mappa)) errore(chi, "mappa " + JSON.stringify(mappa) + " contiene spazi doppi");
    if (/,\s*,/.test(mappa)) errore(chi, "mappa " + JSON.stringify(mappa) + " contiene virgole doppie");
    if (/[,\-–]\s*$/.test(mappa)) errore(chi, "mappa " + JSON.stringify(mappa) + " finisce con una virgola o un trattino");
  });
}

// 28) La sigla «(DP)», residuo di un elenco incollato, non deve comparire in
//     nessun campo di ristoranti e alberghi (anche «( dp )» e simili); e il
//     campo mappa di un ristorante non ripete due volte di seguito lo stesso
//     pezzo tra le virgole (es. "Milano, Milano"), che finirebbe nel testo
//     cercato dal link «Mappa».
{
  const controllaDP = (elenco, etichetta) => {
    elenco.forEach((r, i) => {
      Object.keys(r).forEach((campo) => {
        const v = r[campo];
        if (typeof v === "string" && /\(\s*dp\s*\)/i.test(v)) {
          errore(etichetta + " #" + i + " " + (r.nome || "(senza nome)"), "campo " + campo + " contiene la sigla (DP): " + JSON.stringify(v));
        }
      });
    });
  };
  controllaDP(GUIDA, "GUIDA");
  controllaDP(HOTEL, "HOTEL");
  GUIDA.forEach((r, i) => {
    const pezzi = String(r.mappa || "").split(",").map((s) => s.trim().toLowerCase());
    for (let k = 1; k < pezzi.length; k++) {
      if (pezzi[k] && pezzi[k] === pezzi[k - 1]) {
        errore("GUIDA #" + i + " " + (r.nome || "(senza nome)"), "mappa " + JSON.stringify(r.mappa) + " ripete due volte di seguito \"" + pezzi[k] + "\"");
        break;
      }
    }
  });
}

// 29) Il campo tel diventa il link «Chiama» (tel: con le sole cifre e il +),
//     quindi deve contenere un solo numero: niente «·» e non più di 15 cifre
//     (il massimo di un numero internazionale). Più numeri vanno nel campo
//     telefono, che è solo testo. Il valore non viene stampato: può essere un
//     cellulare.
{
  const unSoloNumero = (elenco, etichetta) => {
    elenco.forEach((r, i) => {
      const tel = r.tel || "";
      if (!tel) return;
      const cifre = tel.replace(/\D/g, "").length;
      if (tel.indexOf("·") !== -1 || cifre > 15) {
        errore(etichetta + " #" + i + " " + (r.nome || "(senza nome)"),
          "tel contiene più di un numero (" + cifre + " cifre" + (tel.indexOf("·") !== -1 ? ", separatore «·»" : "") + "): il link tel: li fonderebbe");
      }
    });
  };
  unSoloNumero(GUIDA, "GUIDA");
  unSoloNumero(HOTEL, "HOTEL");
}

// ---------------------------------------------------------------------------
// Riepilogo
// ---------------------------------------------------------------------------

console.log("");
console.log("--- ERRORI ---");
ERRORI.forEach((r) => console.log(r));
console.log("");
console.log("--- AVVISI ---");
const AVVISI_ALBERGO_SENZA_SCHEDA = AVVISI.filter((a) => a.includes("albergo senza scheda in hotel.js"));
const ALTRI_AVVISI = AVVISI.filter((a) => !a.includes("albergo senza scheda in hotel.js"));
ALTRI_AVVISI.forEach((a) => console.log(a));
if (AVVISI_ALBERGO_SENZA_SCHEDA.length) {
  if (MOSTRA_TUTTO) {
    AVVISI_ALBERGO_SENZA_SCHEDA.forEach((a) => console.log(a));
  } else {
    console.log(
      `AVVISO [itinerari] ${AVVISI_ALBERGO_SENZA_SCHEDA.length} alberghi senza scheda in hotel.js (lancia con --tutto per il dettaglio)`
    );
  }
}

console.log("");
console.log(`Totale ERRORI: ${ERRORI.length}`);
console.log(`Totale AVVISI: ${AVVISI.length}`);

process.exit(ERRORI.length > 0 ? 1 : 0);
