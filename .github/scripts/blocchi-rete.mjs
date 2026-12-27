// Blocchi di rete per test e script di misura (in locale e in produzione).
// Due gruppi, accesi da chi importa questo modulo con installaBlocchi():
//  - iubenda: iubenda.com e i suoi sottodomini (lo script dei cookie non va
//    mai eseguito nelle prove);
//  - statistiche: Cloudflare Web Analytics, cioè cloudflareinsights.com e i
//    suoi sottodomini (il beacon) e qualsiasi indirizzo /cdn-cgi/rum (dove il
//    beacon invia le visite), perché le prove non finiscano nelle statistiche.
// Ogni contesto aperto con chromium.launch() → newContext()/newPage() risponde
// a vuoto a quelle richieste (200 con corpo vuoto; 204 per /cdn-cgi/rum).
// Conteggio per gruppo: «viste» sono le richieste emesse dalle pagine, «servite
// vuote» quelle risposte dal blocco, «arrivate in rete» quelle la cui risposta
// viene da un server vero (serverAddr non nullo), «sfuggite al blocco» quelle
// servite da altri o rimaste senza esito. Le ultime due devono fare zero:
// rapportoBlocchi() le stampa e ne restituisce la somma, da contare come
// errore dello script.
// Un gestore page.route("**/*") ha la precedenza sul blocco: per le richieste
// bloccate deve chiamare route.fallback(), mai route.continue() (vedi
// bloccato() qui sotto).
// Chi lo usa: blocca-iubenda.mjs (tutti e due i gruppi, per tutti i test e gli
// script di misura) e blocca-statistiche.mjs (solo statistiche, per
// test-benvenuto, che ha bisogno di iubenda vero).
// Node, ES module.

import { chromium } from "playwright";

export const IUBENDA = /^https?:\/\/([a-z0-9-]+\.)*iubenda\.com(?=[/:?#]|$)/i;
export const STATISTICHE = /^https?:\/\/(?:([a-z0-9-]+\.)*cloudflareinsights\.com(?=[/:?#]|$)|[^/?#]+\/cdn-cgi\/rum(?=[/?#]|$))/i;

const GRUPPI = {
  iubenda: { re: IUBENDA, nome: "iubenda", stato: null },
  statistiche: { re: STATISTICHE, nome: "statistiche Cloudflare", stato: null },
};
const servite = new WeakSet();
const attivi = [];

/* vero se l'indirizzo è di un gruppo acceso (da usare nei gestori page.route) */
export function bloccato(url) {
  return attivi.some((g) => g.re.test(url));
}

async function proteggiContesto(contesto) {
  for (const g of attivi) {
    await contesto.route(g.re, (route) => {
      servite.add(route.request());
      g.stato.intercettate++;
      const rum = /\/cdn-cgi\/rum(?=[/?#]|$)/.test(route.request().url());
      return rum ? route.fulfill({ status: 204, body: "" }) : route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
    });
  }
  contesto.on("request", (req) => {
    const g = attivi.find((x) => x.re.test(req.url()));
    if (g) g.stato.viste++;
  });
  contesto.on("requestfinished", async (req) => {
    const g = attivi.find((x) => x.re.test(req.url()));
    if (!g) return;
    let server = null;
    try { const r = await req.response(); server = r ? await r.serverAddr() : null; } catch (e) {}
    if (server) g.stato.inRete.push(req.url());
    else if (!servite.has(req)) g.stato.sfuggite.push(req.url());
  });
}

function proteggiBrowser(browser) {
  if (browser.__bloccato) return browser;
  const nuovoContesto = browser.newContext.bind(browser);
  browser.newContext = async function (opzioni) {
    const contesto = await nuovoContesto(opzioni);
    await proteggiContesto(contesto);
    return contesto;
  };
  /* browser.newPage apre un contesto suo: stesso blocco, e il contesto si chiude con la pagina */
  browser.newPage = async function (opzioni) {
    const contesto = await browser.newContext(opzioni);
    const pagina = await contesto.newPage();
    pagina.on("close", () => { contesto.close().catch(() => {}); });
    return pagina;
  };
  browser.__bloccato = true;
  return browser;
}

/* accende i gruppi richiesti (una volta sola per processo) */
export function installaBlocchi(opzioni) {
  if (chromium.__bloccato) throw new Error("blocchi di rete già installati: importa un solo modulo di blocco");
  for (const chiave of Object.keys(GRUPPI)) {
    if (opzioni && opzioni[chiave]) {
      GRUPPI[chiave].stato = { viste: 0, intercettate: 0, inRete: [], sfuggite: [] };
      attivi.push(GRUPPI[chiave]);
    }
  }
  const avvia = chromium.launch.bind(chromium);
  chromium.launch = async function (o) { return proteggiBrowser(await avvia(o)); };
  chromium.__bloccato = true;
}

/* stampa una riga per gruppo acceso e restituisce le richieste arrivate in
   rete più quelle sfuggite al blocco: deve essere zero */
export function rapportoBlocchi() {
  let problemi = 0;
  for (const g of attivi) {
    const s = g.stato;
    const senzaEsito = Math.max(0, s.viste - s.intercettate - s.sfuggite.length - s.inRete.length);
    const n = s.inRete.length + s.sfuggite.length + senzaEsito;
    problemi += n;
    console.log(`blocco ${g.nome}: ${s.viste} richieste viste, ${s.intercettate} servite vuote, ` +
      `${s.inRete.length} arrivate in rete, ${s.sfuggite.length + senzaEsito} sfuggite al blocco` +
      (n ? " (" + s.inRete.concat(s.sfuggite).slice(0, 3).join(", ") + ")" : ""));
  }
  return problemi;
}
