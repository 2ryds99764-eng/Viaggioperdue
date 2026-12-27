// Blocco delle sole statistiche di Cloudflare (Web Analytics) per
// test-benvenuto, che deve caricare iubenda vero per provare il banner dei
// cookie: cloudflareinsights.com e /cdn-cgi/rum rispondono a vuoto, iubenda no.
// Il lavoro lo fa blocchi-rete.mjs (vedi lì risposte e conteggio).
// Node, ES module.

import { installaBlocchi, rapportoBlocchi, bloccato, STATISTICHE } from "./blocchi-rete.mjs";

installaBlocchi({ iubenda: false, statistiche: true });

export const rapportoStatistiche = rapportoBlocchi;
export { bloccato, STATISTICHE };
