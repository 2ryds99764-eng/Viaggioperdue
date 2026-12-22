/* T42 · VIAGGIOPERDUE - MAPPA INTELLIGENTE
   Sovrascrive urlMappa() con versione device-aware.
   Apple Mappe su iPhone/iPad/Mac, Google Maps altrove.
   Deve restare identica a urlMappa di motore.js (lo verifica controlla-dati):
   "etichetta" (facoltativa), quando ci sono le coordinate, diventa la q di
   Apple Mappe e la query di Google Maps. */
function urlMappa(q, lat, lng, etichetta) {
  const ua = navigator.userAgent || navigator.vendor || "";
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(ua) && !window.MSStream;
  const haCoord = (typeof lat === "number" && typeof lng === "number");

  if (isApple) {
    /* Apple Mappe */
    if (haCoord) return "https://maps.apple.com/?ll=" + lat + "," + lng + "&q=" + encodeURIComponent(etichetta || q || (lat + "," + lng));
    return "https://maps.apple.com/?q=" + encodeURIComponent(q || "");
  }
  /* Google Maps: con le coordinate mostra il locale più vicino al punto,
     che può essere un altro; con l'etichetta apre la struttura giusta */
  if (haCoord && etichetta) return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(etichetta);
  if (haCoord) return "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q || "");
}
