/* lenis-liscio.js - scroll fluido (Lenis), senza GSAP.
   Per pagine senza testo narrativo lungo da animare (index.html, itinerari.html):
   solo smoothing dello scroll nativo, nessuna animazione di entrata. */
(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const lenis = new Lenis({ duration: 1.2, smoothWheel: true });

  /* riferimento per il menu del sito (motore.js), che ferma lo scorrimento a menu aperto */
  window.vpdLenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
})();
