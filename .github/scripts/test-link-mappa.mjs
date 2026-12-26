// Test dei link «Mappa»: per ogni ristorante di guida.js il testo cercato è
// «nome, mappa» (solo mappa se comincia già con il nome); un ristorante senza
// coordinate ha il link identico a quello di un commit di riferimento (HEAD),
// uno con lat e lng usa le coordinate con etichettaRistorante come etichetta
// (urlMappaRistorante); per ogni albergo di hotel.js il link resta identico a
// quello del riferimento. Usa urlMappa, etichettaHotel, etichettaRistorante e
// urlMappaRistorante estratte da motore.js (le funzioni vere della pagina) con
// due user agent: Windows (Google Maps) e iPhone (Apple Mappe).
// Uso: node .github/scripts/test-link-mappa.mjs [--rif <commit>]   (default HEAD)
// Node, ES module, nessuna dipendenza esterna; serve git per il riferimento.

import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const iRif = process.argv.indexOf("--rif");
const RIF = iRif !== -1 ? process.argv[iRif + 1] : "HEAD";

const UA = {
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
};
const LUNGHEZZA_MAX = 400;

function caricaArrayGlobale(file, nomeVar) {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  new vm.Script(fs.readFileSync(file, "utf8"), { filename: file }).runInContext(sandbox);
  return sandbox[nomeVar];
}

function estraiFunzione(src, nome) {
  const m = src.match(new RegExp("function " + nome + "\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}"));
  return m ? m[0] : null;
}

// funzioni di un sorgente di motore.js, eseguite con un dato user agent
function funzioni(src, ua, nomi) {
  const codice = nomi.map(function (n) {
    const f = estraiFunzione(src, n);
    if (!f) throw new Error("funzione " + n + " non trovata");
    return f;
  }).join("\n");
  const sandbox = { navigator: { userAgent: ua, vendor: "" } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  new vm.Script(codice + "\n;this.__f = {" + nomi.join(",") + "};").runInContext(sandbox);
  return sandbox.__f;
}

const GUIDA = caricaArrayGlobale("guida.js", "GUIDA");
const HOTEL = caricaArrayGlobale("hotel.js", "HOTEL");
const srcOra = fs.readFileSync("motore.js", "utf8");
let srcRif;
try {
  srcRif = execFileSync("git", ["show", RIF + ":motore.js"], { encoding: "utf8", maxBuffer: 1 << 26 });
} catch (e) {
  console.error("Impossibile leggere motore.js di " + RIF + ": " + e.message);
  process.exit(1);
}

let ok = 0, falliti = 0;
function verifica(descrizione, condizione, dettaglio) {
  if (condizione) ok++;
  else { falliti++; console.log("FAIL " + descrizione + (dettaglio ? " | " + dettaglio : "")); }
}

function confronto(s) {
  return String(s || "").replace(/\s+/g, " ").trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'").toLowerCase();
}
function testoCercato(url) {
  const m = url.match(/[?&](?:query|q)=([^&]*)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

// tutti i link di mappa dei ristoranti in motore.js passano da urlMappaRistorante
{
  const vecchi = (srcOra.match(/urlMappa\(etichettaRistorante\(/g) || []).length;
  const nuovi = (srcOra.match(/urlMappaRistorante\(r\)/g) || []).length - (srcOra.match(/function urlMappaRistorante\(r\)/g) || []).length;
  verifica("motore.js: nessun link di ristorante con urlMappa(etichettaRistorante(...)) senza coordinate", vecchi === 0, vecchi + " punti");
  verifica("motore.js: urlMappaRistorante usata nei quattro punti (guida, «Ristoranti nella stessa zona», chip, concierge)", nuovi === 4, nuovi + " punti");
}

const haCoord = (r) => !!r && typeof r.lat === "number" && typeof r.lng === "number";
// link atteso con le coordinate, scritto qui senza passare da urlMappa
function attesoConCoordinate(chiaveUa, r, etichetta) {
  return chiaveUa === "iphone"
    ? "https://maps.apple.com/?ll=" + r.lat + "," + r.lng + "&q=" + encodeURIComponent(etichetta)
    : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(etichetta);
}
// due casi fissi, indipendenti dai dati: con e senza coordinate
const CASI_FISSI = [
  { nome: "Trattoria di Prova", indirizzo: "Via Roma 1", citta: "Borgo", prov: "XX", mappa: "Via Roma 1, Borgo, XX", lat: 45.5, lng: 9.25 },
  { nome: "Trattoria di Prova", indirizzo: "Via Roma 1", citta: "Borgo", prov: "XX", mappa: "Via Roma 1, Borgo, XX" },
];
const conteggio = { conCoordinate: 0, senza: 0, senzaIdentici: 0 };

Object.keys(UA).forEach(function (chiaveUa) {
  const ora = funzioni(srcOra, UA[chiaveUa], ["urlMappa", "etichettaHotel", "etichettaRistorante", "urlMappaRistorante"]);
  const rif = funzioni(srcRif, UA[chiaveUa], ["urlMappa", "etichettaHotel", "etichettaRistorante"]);

  CASI_FISSI.forEach(function (r) {
    const url = ora.urlMappaRistorante(r);
    if (haCoord(r)) {
      verifica("caso fisso con coordinate (" + chiaveUa + "): link con le coordinate e l'etichetta del ristorante", url === attesoConCoordinate(chiaveUa, r, ora.etichettaRistorante(r)), url);
    } else {
      verifica("caso fisso senza coordinate (" + chiaveUa + "): link identico a " + RIF, url === rif.urlMappa(rif.etichettaRistorante(r)), url);
    }
  });

  GUIDA.forEach(function (r, i) {
    const chi = "ristorante " + (i + 1) + " «" + (r && r.nome) + "» (" + chiaveUa + ")";
    const url = ora.urlMappaRistorante(r);
    if (haCoord(r)) {
      if (chiaveUa === "iphone") conteggio.conCoordinate++;
      verifica(chi + ": con coordinate, link con lat/lng ed etichetta del ristorante", url === attesoConCoordinate(chiaveUa, r, ora.etichettaRistorante(r)), url);
    } else {
      const prima = rif.urlMappa(rif.etichettaRistorante(r));
      if (chiaveUa === "iphone") { conteggio.senza++; if (url === prima) conteggio.senzaIdentici++; }
      verifica(chi + ": senza coordinate, link identico a " + RIF, url === prima, url + " ≠ " + prima);
    }
    const testo = testoCercato(url);
    const nome = confronto(r && r.nome);
    verifica(chi + ": testo cercato leggibile", testo !== null, url);
    if (testo === null) return;
    const t = confronto(testo);
    verifica(chi + ": nome presente", nome !== "" && (t.indexOf(nome) !== -1 || confronto(r.mappa).indexOf(nome) === 0), testo);
    verifica(chi + ": niente «undefined»", url.indexOf("undefined") === -1 && testo.indexOf("undefined") === -1, testo);
    verifica(chi + ": niente «,,»", !/,\s*,/.test(testo), testo);
    verifica(chi + ": niente virgola iniziale o finale", !/^\s*,/.test(testo) && !/,\s*$/.test(testo), testo);
    verifica(chi + ": niente spazi doppi", !/\s{2,}/.test(testo) && testo === testo.trim(), testo);
    verifica(chi + ": URL sotto " + LUNGHEZZA_MAX + " caratteri", url.length < LUNGHEZZA_MAX, url.length + " caratteri");
  });

  HOTEL.forEach(function (h, i) {
    const chi = "albergo " + (i + 1) + " «" + h.nome + "» (" + chiaveUa + ")";
    const a = ora.urlMappa(h.mappa, h.lat, h.lng, ora.etichettaHotel(h));
    const b = rif.urlMappa(h.mappa, h.lat, h.lng, rif.etichettaHotel(h));
    verifica(chi + ": link identico a " + RIF, a === b, a + " ≠ " + b);
  });
});

console.log("Ristoranti: " + GUIDA.length + " (con coordinate: " + conteggio.conCoordinate + ", senza: " + conteggio.senza + ", di cui con link identico a " + RIF + ": " + conteggio.senzaIdentici + "), alberghi: " + HOTEL.length + ", user agent: " + Object.keys(UA).join(", ") + ", riferimento: " + RIF);
console.log((falliti ? "FALLITO" : "OK") + ": " + ok + " verifiche superate, " + falliti + " fallite");
process.exit(falliti ? 1 : 0);
