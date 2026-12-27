// Blocco di iubenda e delle statistiche di Cloudflare (Web Analytics) per tutti
// i test e gli script di misura che aprono un browser, in locale e in
// produzione: basta importare questo modulo prima di avviare il browser.
// Il lavoro lo fa blocchi-rete.mjs (vedi lì gruppi, risposte e conteggio).
// Eccezione: test-benvenuto, che ha bisogno di iubenda vero, importa
// blocca-statistiche.mjs (solo statistiche).
// Node, ES module.

import { installaBlocchi, rapportoBlocchi, bloccato, IUBENDA, STATISTICHE } from "./blocchi-rete.mjs";

installaBlocchi({ iubenda: true, statistiche: true });

/* nome storico: stampa i conteggi dei due gruppi e restituisce le richieste
   arrivate in rete o sfuggite al blocco (deve essere zero) */
export const rapportoIubenda = rapportoBlocchi;
export { bloccato, IUBENDA, STATISTICHE };
