/* T42 · VIAGGIOPERDUE - TESTO LINK RITORNO
   Il collegamento di ritorno in alto verso la home (a.ritorno con href
   "index.html") legge sempre «Riprendi il viaggio». Si corregge alla fine del
   DOMContentLoaded (questo file è caricato dopo motore.js, quindi il suo
   ascoltatore parte dopo quello che disegna le intestazioni) e poi ogni volta
   che un collegamento simile compare o cambia, qualunque sia l'ordine di arrivo
   degli script. Solo a.ritorno: il link «Home» del footer non si tocca. */
(function () {
  "use strict";
  var TESTO = "Riprendi il viaggio";
  var SELETTORE = "a.ritorno[href='index.html']";

  function correggi() {
    var links = document.querySelectorAll(SELETTORE);
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.textContent.trim() !== TESTO || a.children.length) a.textContent = TESTO;
    }
  }

  function avvia() {
    correggi();
    if (window.MutationObserver && document.body) {
      new MutationObserver(correggi).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvia);
  else avvia();
})();
