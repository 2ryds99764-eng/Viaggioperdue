// Blocco di iubenda per test e script di misura (in locale e in produzione).
// Lo script dei cookie di iubenda non va mai eseguito: basta importare questo
// modulo prima di avviare il browser. Ogni contesto aperto con
// chromium.launch() → newContext()/newPage() risponde a vuoto (200, corpo
// vuoto) alle richieste verso iubenda.com e i suoi sottodomini.
// Conteggio: «viste» sono le richieste verso iubenda emesse dalle pagine,
// «servite vuote» quelle risposte dal blocco, «arrivate in rete» quelle la cui
// risposta viene da un server vero (serverAddr non nullo), «sfuggite al
// blocco» quelle servite da altri o rimaste senza esito. Le ultime due devono
// fare zero: rapportoIubenda() le stampa e ne restituisce la somma, da
// contare come errore dello script.
// Un gestore page.route("**/*") ha la precedenza sul blocco: per le richieste
// verso iubenda deve chiamare route.fallback(), mai route.continue()
// (vedi IUBENDA qui sotto).
// Eccezione: test-benvenuto non importa questo modulo.
// Node, ES module.

import { chromium } from "playwright";

export const IUBENDA = /^https?:\/\/([a-z0-9-]+\.)*iubenda\.com(?=[/:?#]|$)/i;

const stato = { viste: 0, intercettate: 0, inRete: [], sfuggite: [] };
const servite = new WeakSet();

async function proteggiContesto(contesto) {
  await contesto.route(IUBENDA, (route) => {
    servite.add(route.request());
    stato.intercettate++;
    return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
  });
  contesto.on("request", (req) => { if (IUBENDA.test(req.url())) stato.viste++; });
  contesto.on("requestfinished", async (req) => {
    if (!IUBENDA.test(req.url())) return;
    let server = null;
    try { const r = await req.response(); server = r ? await r.serverAddr() : null; } catch (e) {}
    if (server) stato.inRete.push(req.url());
    else if (!servite.has(req)) stato.sfuggite.push(req.url());
  });
}

function proteggiBrowser(browser) {
  if (browser.__iubendaBloccato) return browser;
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
  browser.__iubendaBloccato = true;
  return browser;
}

if (!chromium.__iubendaBloccato) {
  const avvia = chromium.launch.bind(chromium);
  chromium.launch = async function (opzioni) { return proteggiBrowser(await avvia(opzioni)); };
  chromium.__iubendaBloccato = true;
}

/* restituisce le richieste arrivate in rete piu' quelle sfuggite al blocco
   (servite da altri o senza esito): deve essere zero */
export function rapportoIubenda() {
  const senzaEsito = Math.max(0, stato.viste - stato.intercettate - stato.sfuggite.length - stato.inRete.length);
  const problemi = stato.inRete.length + stato.sfuggite.length + senzaEsito;
  console.log(`iubenda bloccato: ${stato.viste} richieste viste, ${stato.intercettate} servite vuote, ` +
    `${stato.inRete.length} arrivate in rete, ${stato.sfuggite.length + senzaEsito} sfuggite al blocco` +
    (problemi ? " (" + stato.inRete.concat(stato.sfuggite).slice(0, 3).join(", ") + ")" : ""));
  return problemi;
}
