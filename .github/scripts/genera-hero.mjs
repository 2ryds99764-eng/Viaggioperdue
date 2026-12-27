// Genera il blocco statico dell'intestazione della home (tutto tranne le
// immagini della galleria, che restano inserite da motore.js) a partire da
// dati.js, e lo scrive in index.html tra i marcatori HERO-INIZIO/HERO-FINE.
// Node, ES module, nessuna dipendenza esterna.
// Uso: node genera-hero.mjs           -> scrive index.html
//      node genera-hero.mjs --controlla -> non scrive, exit 1 se non coincide

import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { estraiBloccoCld } from "./genera-copertine.mjs";

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, "..", "..");
const FILE_DATI = path.join(RADICE, "dati.js");
const FILE_INDEX = path.join(RADICE, "index.html");

export const MARCATORE_INIZIO =
  "<!-- HERO-INIZIO (generato da .github/scripts/genera-hero.mjs da dati.js: non modificare a mano) -->";
export const MARCATORE_FINE = "<!-- HERO-FINE -->";

export function esc(t) {
  return String(t == null ? "" : t)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* carica T42.sito da dati.js in un contesto vm, come fanno gli altri script
   (controlla-dati.mjs, genera-sitemap.mjs): "const T42" non si attacca al
   contesto, quindi lo recuperiamo con un'espressione finale */
export function leggiSitoDaFile(fileDati = FILE_DATI) {
  const sandbox = {};
  sandbox.window = sandbox;
  const contesto = vm.createContext(sandbox);
  const codice = fs.readFileSync(fileDati, "utf8");
  const script = new vm.Script(codice + "\n;\n(T42);", { filename: fileDati });
  const T42 = script.runInContext(contesto);
  return T42.sito;
}

/* stesso markup che costruisciHome() produce oggi in motore.js, tranne le
   immagini della galleria (restano inserite da JS con insertAdjacentHTML) */
export function costruisciBloccoHero(s) {
  const marchio =
    s.logoBianco && s.logoBianco.trim() !== ""
      ? '<img class="hero-logo" width="1010" height="550" fetchpriority="high" src="' +
        esc(s.logoBianco) +
        '" alt="' +
        esc(s.nome) +
        '">'
      : '<div class="hero-nome">' + esc(s.heroTitolo || s.nome) + "</div>";

  return (
    MARCATORE_INIZIO +
    "\n" +
    '    <div class="hero-velo"></div>\n' +
    '    <div class="hero-dentro">\n' +
    '      <div class="hero-sigla anima d1">Viaggio<em>per</em>due</div>\n' +
    "      " +
    marchio +
    "\n" +
    (s.heroSotto ? '      <p class="hero-sotto anima d3">' + esc(s.heroSotto) + "</p>\n" : "") +
    "    </div>\n" +
    '    <a class="hero-scroll" href="#categorie" aria-label="Scorri"><span>scorri</span><span class="hero-freccia">↓</span></a>\n' +
    "  " +
    MARCATORE_FINE
  );
}

/* estrae il blocco attuale tra i marcatori dal testo di index.html, o null
   se i marcatori non ci sono */
export function estraiBloccoAttuale(contenutoHtml) {
  const i = contenutoHtml.indexOf(MARCATORE_INIZIO);
  const f = contenutoHtml.indexOf(MARCATORE_FINE);
  if (i === -1 || f === -1 || f < i) return null;
  return contenutoHtml.slice(i, f + MARCATORE_FINE.length);
}

/* inserisce o sostituisce il blocco dentro <header class="hero" id="hero">...</header> */
export function applicaBlocco(contenutoHtml, bloccoNuovo) {
  const esistente = estraiBloccoAttuale(contenutoHtml);
  if (esistente !== null) {
    return contenutoHtml.replace(esistente, bloccoNuovo);
  }
  const re = /(<header class="hero" id="hero">)(\s*)(<\/header>)/;
  if (!re.test(contenutoHtml)) {
    throw new Error('Non trovo <header class="hero" id="hero"></header> in index.html');
  }
  return contenutoHtml.replace(re, "$1\n  " + bloccoNuovo + "\n$3");
}

/* ---------------------------------------------------------------------------
   Preload della prima foto della copertina, nell'head di index.html.
   Computer, tablet e telefono in orizzontale: lo stesso <link> statico di
   sempre (href e imagesrcset), con la media complementare a HOME_MEDIA.
   Telefoni in verticale: un piccolo script crea il preload con cldHome(), la
   stessa funzione che motore.js usa per lo sfondo (blocchi CLD e COPERTINAHOME
   copiati da motore.js), così preload e sfondo chiedono lo stesso indirizzo.
--------------------------------------------------------------------------- */
const FILE_MOTORE = path.join(RADICE, "motore.js");
export const MARCATORE_PRELOAD_INIZIO =
  "<!-- HEROPRELOAD-INIZIO (generato da .github/scripts/genera-hero.mjs da dati.js e motore.js: non modificare a mano) -->";
export const MARCATORE_PRELOAD_FINE = "<!-- HEROPRELOAD-FINE -->";

export function estraiBloccoCopertinaHome(fileMotore = FILE_MOTORE) {
  const testo = fs.readFileSync(fileMotore, "utf8");
  const inizio = testo.indexOf("/* COPERTINAHOME-INIZIO");
  const fine = testo.indexOf("/* COPERTINAHOME-FINE */");
  if (inizio === -1 || fine === -1) throw new Error("Blocco COPERTINAHOME-INIZIO/COPERTINAHOME-FINE non trovato in motore.js");
  const fineCommento = testo.indexOf("*/", inizio) + 2;
  return testo.slice(testo.indexOf("\n", fineCommento) + 1, fine).trimEnd();
}

export function costruisciPreloadHero(s, fileMotore = FILE_MOTORE) {
  const galleria = (s.heroGalleria && s.heroGalleria.length) ? s.heroGalleria : (s.hero ? [s.hero] : []);
  if (!galleria.length) return MARCATORE_PRELOAD_INIZIO + "\n  " + MARCATORE_PRELOAD_FINE;
  const u = galleria[0];
  const bloccoCld = estraiBloccoCld(fileMotore);
  const bloccoHome = estraiBloccoCopertinaHome(fileMotore);
  const sb = { window: { devicePixelRatio: 2 } };
  vm.createContext(sb);
  const f = new vm.Script(bloccoCld + "\n" + bloccoHome + "\n;({ cld, cldSrcset, HOME_MEDIA });").runInContext(sb);
  const href = f.cld(u, 800);
  const srcset = f.cldSrcset(u, [480, 800, 1200, 1600, 2000, 2400]);
  const rientra = (blocco) => blocco.split("\n").map(function (r) { return "    " + r; }).join("\n");
  return (
    MARCATORE_PRELOAD_INIZIO + "\n" +
    '  <link rel="preload" as="image" fetchpriority="high" media="not all and ' + f.HOME_MEDIA + '" href="' + href +
      '" imagesrcset="' + srcset + '" imagesizes="100vw">\n' +
    "  <script>\n" +
    "  (function () {\n" +
    '    "use strict";\n' +
    rientra(bloccoCld) + "\n" +
    rientra(bloccoHome) + "\n" +
    "    try {\n" +
    "      if (window.matchMedia && window.matchMedia(HOME_MEDIA).matches) {\n" +
    '        var l = document.createElement("link");\n' +
    '        l.rel = "preload";\n' +
    '        l.as = "image";\n' +
    "        l.href = cldHome(" + JSON.stringify(u) + ");\n" +
    '        l.setAttribute("fetchpriority", "high");\n' +
    "        document.head.appendChild(l);\n" +
    "      }\n" +
    "    } catch (e) {}\n" +
    "  })();\n" +
    "  </script>\n" +
    "  " + MARCATORE_PRELOAD_FINE
  );
}

export function estraiPreloadAttuale(contenutoHtml) {
  const i = contenutoHtml.indexOf(MARCATORE_PRELOAD_INIZIO);
  const f = contenutoHtml.indexOf(MARCATORE_PRELOAD_FINE);
  if (i === -1 || f === -1 || f < i) return null;
  return contenutoHtml.slice(i, f + MARCATORE_PRELOAD_FINE.length);
}

/* sostituisce il blocco tra i marcatori; la prima volta prende il posto del
   vecchio <link rel="preload" as="image"> scritto a mano nell'head */
export function applicaPreload(contenutoHtml, bloccoNuovo) {
  const esistente = estraiPreloadAttuale(contenutoHtml);
  if (esistente !== null) return contenutoHtml.replace(esistente, bloccoNuovo);
  const re = /<link rel="preload" as="image"[^>]*>/;
  if (!re.test(contenutoHtml)) throw new Error("Non trovo il preload della copertina nell'head di index.html");
  return contenutoHtml.replace(re, bloccoNuovo);
}

function main() {
  const CONTROLLA = process.argv.includes("--controlla");
  const s = leggiSitoDaFile();
  const bloccoNuovo = costruisciBloccoHero(s);
  const preloadNuovo = costruisciPreloadHero(s);
  const contenutoAttuale = fs.readFileSync(FILE_INDEX, "utf8");
  const bloccoAttuale = estraiBloccoAttuale(contenutoAttuale);
  const preloadAttuale = estraiPreloadAttuale(contenutoAttuale);

  if (CONTROLLA) {
    if (bloccoAttuale === bloccoNuovo && preloadAttuale === preloadNuovo) {
      console.log("OK: l'intestazione e il preload della copertina di index.html coincidono con dati.js e motore.js.");
      process.exit(0);
    }
    if (bloccoAttuale !== bloccoNuovo) console.log("ERRORE: l'intestazione di index.html NON coincide con dati.js.");
    if (preloadAttuale !== preloadNuovo) console.log("ERRORE: il preload della copertina di index.html NON coincide con dati.js e motore.js.");
    console.log("Lancia: node .github/scripts/genera-hero.mjs");
    process.exit(1);
  }

  const contenutoNuovo = applicaPreload(applicaBlocco(contenutoAttuale, bloccoNuovo), preloadNuovo);
  if (contenutoNuovo === contenutoAttuale) {
    console.log("index.html già allineato a dati.js e motore.js: nessuna modifica.");
    process.exit(0);
  }
  fs.writeFileSync(FILE_INDEX, contenutoNuovo);
  console.log("index.html aggiornato con l'intestazione e il preload generati da dati.js e motore.js.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
