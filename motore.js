/* ===================================================================
   T42 · VIAGGIOPERDUE - MOTORE DEL SITO
   Costruisce le pagine leggendo i contenuti da dati.js.
   Non è necessario modificare questo file per aggiornare i contenuti.
=================================================================== */

/* CLD-INIZIO: aiuti per le immagini Cloudinary (q_auto, f_auto, larghezza adatta) */
const CLD_LARGHEZZE = [480, 800, 1200, 1600, 2000, 2400];
function cldLarghezza(cssPx, massimo) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const serve = cssPx * dpr, tetto = massimo || 2400;
  for (const w of CLD_LARGHEZZE) { if (w >= serve || w >= tetto) return Math.min(w, tetto); }
  return Math.min(CLD_LARGHEZZE[CLD_LARGHEZZE.length - 1], tetto);
}
function cld(url, w) {
  if (typeof url !== "string") return url;
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (!m) return url;
  const segs = m[2].split("/"), trasf = [];
  while (segs.length > 1 && /^[a-z]{1,3}_[^,/]+(,[a-z]{1,3}_[^,/]+)*$/.test(segs[0])) trasf.push(segs.shift());
  const gia = trasf.join(",");
  const soloLarghezza = gia.match(/^w_(\d+),q_auto,f_auto$/);
  if (soloLarghezza) {
    const n = Number(soloLarghezza[1]);
    if (w < n) return m[1] + "c_limit,w_" + w + ",q_auto,f_auto/" + segs.join("/");
    return url;
  }
  if (/(^|,)(w_|q_auto|f_auto)/.test(gia)) return url;
  const vecchie = gia.split(",").filter(function (t) { return t && t !== "f_jpg"; }).join(",");
  return m[1] + (vecchie ? vecchie + "/" : "") + "c_limit,w_" + w + ",q_auto,f_auto/" + segs.join("/");
}
function cldSrcset(url, larghezze) {
  return larghezze.map(function (w) { return cld(url, w) + " " + w + "w"; }).join(", ");
}
/* CLD-FINE */

/* lettore Vimeo al tocco (Escape e racconti): prima solo il poster da
   Cloudinary in un pulsante, nessuna richiesta a Vimeo; al tocco l'iframe con
   dnt=1. Le classi escape-video-* sono quelle nate con l'Escape N.7 */
function htmlAvvioVimeo(poster) {
  return '<button type="button" class="escape-video-avvio" aria-label="Guarda il video">' +
    '<img src="' + esc(cld(poster, 800)) + '" srcset="' + esc(cldSrcset(poster, [480, 800, 1200, 1600])) + '"' +
    ' sizes="(max-width: 760px) 100vw, 704px" loading="lazy" decoding="async" alt="">' +
    '<span class="escape-video-play" aria-hidden="true"></span></button>';
}
function attivaLettoreVimeo(box, id, hash, titolo) {
  box.querySelector("button").addEventListener("click", function () {
    const src = "https://player.vimeo.com/video/" + id +
      "?" + (/^[0-9a-f]+$/i.test(hash || "") ? "h=" + hash + "&" : "") +
      "dnt=1&autoplay=1&playsinline=1";
    const ifr = document.createElement("iframe");
    ifr.src = src;
    ifr.title = titolo;
    ifr.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
    ifr.setAttribute("allowfullscreen", "");
    box.innerHTML = "";
    box.appendChild(ifr);
    ifr.focus();
  });
}

/* RITAGLIO-INIZIO: copertina delle storie ritagliata lato server per i telefoni
   in verticale (genera-copertine copia questo blocco nel preload di storia.html).
   Stessa larghezza (quindi stessa densità) dell'immagine di oggi, poi, solo se
   l'immagine è più larga di 1,2:1, si tiene la parte centrale ad altezza piena.
   La condizione dipende solo da larghezza e orientamento, che le barre del
   browser non cambiano: nessun cambio di sorgente (e secondo download) quando
   la barra si ritira. Il riquadro (100vw - 56px per max(46vh, 280px)) resta entro
   1,2 sui telefoni (fino a 1,21 a 412×640, 1,34 solo sotto 609 px d'altezza a
   430 px di larghezza): lì object-fit: cover mostra la stessa porzione di oggi.
   Eccezione per i panorami oltre 2:1 (dopo rotazione e altre trasformazioni
   proprie, che restano prima): ridurre e poi ritagliare lascerebbe meno di metà
   dell'altezza (paponi, 3928x1684 ruotata: 617x514 a 1200), quindi lì si ritaglia
   prima, stessa parte centrale, e si riduce dopo. Sotto 2:1 il primo passaggio
   non scatta e il file resta identico. */
const RITAGLIO_MEDIA = "(max-width: 430px) and (orientation: portrait)";
function cldRitaglio(url, w) {
  const u = cld(url, w), da = "c_limit,w_" + w + ",q_auto,f_auto/";
  if (typeof u !== "string" || u.indexOf(da) === -1) return null;
  return u.replace(da, "if_ar_gt_2/c_fill,g_center,ar_1.2/if_end/c_limit,w_" + w + "/if_ar_gt_1.2/c_fill,g_center,ar_1.2/if_end/q_auto,f_auto/");
}
function cldRitaglioSrcset(url, larghezze) {
  const parti = larghezze.map(function (w) { const r = cldRitaglio(url, w); return r ? r + " " + w + "w" : null; });
  return parti.indexOf(null) === -1 ? parti.join(", ") : null;
}
/* RITAGLIO-FINE */

/* GALLERIA-INIZIO: foto delle gallerie delle storie ritagliate lato server nella
   proporzione del riquadro (figure 3:4 con object-fit: cover e object-position al
   centro): stessa inquadratura di oggi, ma il file ha l'altezza piena invece di
   480 px di larghezza e basta. c_lfill non ingrandisce gli originali più piccoli
   del ritaglio (resta lo stesso centro, il resto lo taglia object-fit). Le
   trasformazioni proprie dell'indirizzo (rotazione e simili) restano prima. */
function cldGalleria(url) {
  const u = cld(url, 480), da = "c_limit,w_480,q_auto,f_auto/";
  if (typeof u !== "string" || u.indexOf(da) === -1) return u;
  return u.replace(da, "c_lfill,g_center,ar_0.75,w_480,q_auto,f_auto/");
}
/* GALLERIA-FINE */

/* COPERTINAHOME-INIZIO: foto della copertina della home (genera-hero.mjs copia
   questo blocco nel preload di index.html). Sui telefoni in verticale
   (HOME_MEDIA) ritaglio lato server largo 800 px, al centro, con la proporzione
   dello schermo arrotondata per eccesso a 0,02 (larghezza / altezza della
   finestra, almeno 560 come il min-height di .hero): mai più stretta del
   riquadro, quindi background-size: cover taglia solo i lati e si vede la stessa
   parte centrale, ad altezza piena, di oggi. c_lfill non ingrandisce. Altrove
   (computer, tablet, telefono in orizzontale) lo stesso indirizzo di prima. */
const HOME_MEDIA = "(max-width: 500px) and (orientation: portrait)";
function cldHome(url) {
  if (window.matchMedia && window.matchMedia(HOME_MEDIA).matches) {
    const u = cld(url, 800), da = "c_limit,w_800,q_auto,f_auto/";
    if (typeof u === "string" && u.indexOf(da) !== -1) {
      const ar = Math.ceil(window.innerWidth / Math.max(window.innerHeight, 560) * 50) / 50;
      return u.replace(da, "c_lfill,g_center,ar_" + ar.toFixed(2) + ",w_800,q_auto,f_auto/");
    }
  }
  return cld(url, cldLarghezza(window.innerWidth, 2400));
}
/* COPERTINAHOME-FINE */

/* piccola utilità: mette in sicurezza i testi */
function esc(t) {
  return String(t == null ? "" : t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* come esc, ma rende "per" in corsivo in "Viaggioperdue" */
function escV(t) {
  return esc(t).replace(/Viaggioperdue/g, 'Viaggio<em>per</em>due');
}

/* numero romano leggero per le categorie in home (I, II, III...) */
function romano(n) {
  return ["I","II","III","IV","V","VI","VII","VIII","IX","X"][n] || (n + 1);
}

/* link mappa universale (Google Maps): funziona su iPhone, Android e PC.
   Usa le coordinate se presenti, altrimenti la query testuale.
   Su iPhone/iPad/Mac apre Apple Mappe; altrove Google Maps.
   "etichetta" (facoltativa) serve quando ci sono le coordinate: con un
   indirizzo vago la q del campo mappa non apre la scheda della struttura,
   il suo nome invece sì (Apple la usa come q, Google come query).
   mappa-fix.js ne ha una copia identica (caricata dopo, è quella attiva):
   controlla-dati verifica che restino uguali. */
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

/* etichetta di un albergo per urlMappa: "nome, citta" (solo nome se citta è vuota) */
function etichettaHotel(h) {
  const nome = (h && h.nome) || "";
  const citta = (h && h.citta) || "";
  return citta ? nome + ", " + citta : nome;
}

/* testo per urlMappa di un ristorante di guida.js: "nome, mappa", oppure solo
   mappa se comincia già con il nome (senza maiuscole, accenti, apostrofi
   tipografici); con mappa vuoto, "nome, citta". Spazi doppi ridotti a uno,
   virgole doppie, iniziali e finali tolte. */
function etichettaRistorante(r) {
  const pulisci = function (s) {
    return String(s || "").replace(/\s+/g, " ").replace(/\s*,(\s*,)+/g, ",").replace(/^[\s,]+|[\s,]+$/g, "");
  };
  const confronto = function (s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'").toLowerCase();
  };
  const nome = pulisci(r && r.nome);
  const mappa = pulisci(r && r.mappa);
  if (!mappa) {
    const citta = pulisci(r && r.citta);
    return (nome && citta) ? nome + ", " + citta : (nome || citta);
  }
  if (!nome) return mappa;
  const n = confronto(nome), m = confronto(mappa);
  if (m.indexOf(n) === 0 && !/[a-z0-9]/.test(m.charAt(n.length))) return mappa;
  return nome + ", " + mappa;
}

/* link «Mappa» di un ristorante di guida.js: con lat e lng numerici usa le
   coordinate, con etichettaRistorante(r) come etichetta (Apple apre il punto,
   Google cerca l'etichetta); senza coordinate e' il link di sempre, la ricerca
   per testo di etichettaRistorante(r) */
function urlMappaRistorante(r) {
  const etichetta = etichettaRistorante(r);
  if (r && typeof r.lat === "number" && typeof r.lng === "number") return urlMappa(etichetta, r.lat, r.lng, etichetta);
  return urlMappa(etichetta);
}

const ORDINE_SIMBOLI_RISTORANTE = ["🌅", "🌳", "♥️"];
const ETICHETTE_SIMBOLO_RISTORANTE = {
  "🌅": "Pied dans l'eau",
  "🌳": "Isolato",
  "♥️": "Charme",
  "🌄": "Splendida vista",
  "🥪": "Sandwich gourmet",
  "⛱️": "Spiaggia privata",
  "💎": "Grande tavola",
  "⛰️": "Montagna",
  "📜": "Tradizione familiare",
  "👑": "Grande tradizione"
};
/* scopre nelle note di window.GUIDA quali simboli sono davvero in uso,
   così eventuali nuovi simboli aggiunti ai dati compaiono da soli qui */
function elencoSimboliRistorante() {
  const trovati = new Set();
  (window.GUIDA || []).forEach(function (r) {
    const note = r.note || "";
    (note.match(/\p{Extended_Pictographic}️?/gu) || []).forEach(function (s) { trovati.add(s); });
  });
  const ordinati = ORDINE_SIMBOLI_RISTORANTE.filter(function (s) { return trovati.has(s); });
  Array.from(trovati).sort().forEach(function (s) {
    if (ordinati.indexOf(s) === -1) ordinati.push(s);
  });
  return [{ v: "", t: "Qualsiasi", icona: "✨" }].concat(
    ordinati.map(function (s) { return { v: s, t: ETICHETTE_SIMBOLO_RISTORANTE[s] || s }; })
  );
}

/* osservatore condiviso per gli sfondi Cloudinary caricati pigramente (data-bg) */
let osservatoreCldBg = null;
function impostaSfondiPigri(elementi, larghezzaFallback) {
  elementi.forEach(function (el) {
    if (el.style.backgroundImage) return;
    const url = el.getAttribute("data-bg");
    if (url) el.setAttribute("data-bg", cld(url, larghezzaFallback));
  });
  if (typeof IntersectionObserver === "undefined") {
    elementi.forEach(function (el) {
      if (el.style.backgroundImage) return;
      const url = el.getAttribute("data-bg");
      if (url) el.style.backgroundImage = "url('" + url + "')";
    });
    return;
  }
  if (!osservatoreCldBg) {
    osservatoreCldBg = new IntersectionObserver(function (voci) {
      voci.forEach(function (voce) {
        if (!voce.isIntersecting) return;
        const el = voce.target;
        osservatoreCldBg.unobserve(el);
        if (el.style.backgroundImage) return;
        const url = el.getAttribute("data-bg");
        if (url) el.style.backgroundImage = "url('" + url + "')";
      });
    }, { rootMargin: "600px 0px" });
  }
  elementi.forEach(function (el) {
    if (!el.style.backgroundImage) osservatoreCldBg.observe(el);
  });
}

/* ----------- COSTRUZIONE DELLA HOME ----------- */
function costruisciHome() {
  const s = T42.sito;

  /* ---- HERO a tutto schermo ---- */
  const hero = document.getElementById("hero");
  if (hero) {
    const galleria = (s.heroGalleria && s.heroGalleria.length) ? s.heroGalleria : (s.hero ? [s.hero] : []);
    const immaginiHero = galleria.map(function (url, i) {
      const trasformato = cldHome(url);
      if (i === 0) {
        return '<div class="hero-img attiva" style="background-image:url(\'' + esc(trasformato) + '\')"></div>';
      }
      return '<div class="hero-img" data-bg="' + esc(trasformato) + '"></div>';
    }).join('');
    if (hero.querySelector(".hero-dentro")) {
      /* intestazione già nell'HTML (generata da .github/scripts/genera-hero.mjs
         da dati.js): aggiungiamo solo le immagini della galleria, senza
         toccare il resto */
      hero.insertAdjacentHTML("afterbegin", immaginiHero);
    } else {
      const marchio = (s.logoBianco && s.logoBianco.trim() !== "")
        ? '<img class="hero-logo" width="1010" height="550" src="' + esc(s.logoBianco) + '" alt="' + esc(s.nome) + '">'
        : '<div class="hero-nome">' + esc(s.heroTitolo || s.nome) + '</div>';
      hero.innerHTML =
        immaginiHero +
        '<div class="hero-velo"></div>' +
        '<div class="hero-dentro">' +
          '<div class="hero-sigla anima d1">Viaggio<em>per</em>due</div>' +
          marchio +
          (s.heroSotto ? '<p class="hero-sotto anima d3">' + esc(s.heroSotto) + '</p>' : '') +
        '</div>' +
        '<a class="hero-scroll" href="#categorie" aria-label="Scorri"><span>scorri</span><span class="hero-freccia">↓</span></a>';
    }

    /* ruotando il telefono a pagina aperta (si entra o si esce da HOME_MEDIA)
       si ricalcolano gli indirizzi: la foto visibile resta finché la nuova non è
       arrivata, le altre si riscaricano solo quando servono */
    if (window.matchMedia) {
      const mqHome = window.matchMedia(HOME_MEDIA);
      const cambiaOrientamento = function () {
        hero.querySelectorAll(".hero-img").forEach(function (el, i) {
          const nuovo = cldHome(galleria[i]);
          if (el.classList.contains("attiva")) {
            const im = new Image();
            im.onload = function () { el.style.backgroundImage = "url('" + nuovo + "')"; };
            im.src = nuovo;
          } else {
            el.style.backgroundImage = "";
            el.setAttribute("data-bg", nuovo);
          }
        });
      };
      if (mqHome.addEventListener) mqHome.addEventListener("change", cambiaOrientamento);
      else if (mqHome.addListener) mqHome.addListener(cambiaOrientamento);
    }

    if (galleria.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const immagini = hero.querySelectorAll(".hero-img");
      let indice = 0;

      function caricaImmagineHero(el, fine) {
        if (!el) { fine(true); return; }
        if (el.style.backgroundImage) { fine(); return; }
        const url = el.getAttribute("data-bg");
        if (!url) { fine(true); return; }
        let risolto = false;
        const img = new Image();
        img.onload = function () {
          if (risolto) return;
          risolto = true;
          el.style.backgroundImage = "url('" + url + "')";
          fine();
        };
        img.onerror = function () {
          if (risolto) return;
          risolto = true;
          fine(true);
        };
        img.src = url;
        setTimeout(function () {
          if (risolto) return;
          risolto = true;
          fine(true);
        }, 4000);
      }

      setInterval(function () {
        const successivo = (indice + 1) % immagini.length;
        caricaImmagineHero(immagini[successivo], function (nonPronta) {
          if (nonPronta) return;
          immagini[indice].classList.remove("attiva");
          indice = successivo;
          immagini[indice].classList.add("attiva");
          const dopo = (indice + 1) % immagini.length;
          caricaImmagineHero(immagini[dopo], function () {});
        });
      }, 5000);
    }
  }

  /* ---- breve manifesto sotto l'hero ---- */
  const man = document.getElementById("manifesto");
  if (man) {
    man.innerHTML =
      '<p class="payoff anima d1">' + escV(s.payoff) + '</p>' +
      '<p class="intro anima d2">' + escV(s.introduzione).replace(/\n/g, '<br>') + '</p>' +
      '<a class="chisiamo-link anima d3" href="chisiamo.html">Chi siamo →</a>';
  }

  /* ---- categorie come grandi tessere fotografiche ---- */
  const grid = document.getElementById("categorie");
  if (grid) {
    const larghezzaTessera = cldLarghezza(Math.min(window.innerWidth, 1100) / (window.innerWidth > 860 ? 2 : 1), 1600);
    grid.innerHTML =
      '<div class="cat-occhiello">Le sei vie</div>' +
      '<div class="tessere">' +
      T42.categorie.map(function (c, i) {
        const sfondo = (c.tessera && c.tessera.trim() !== "")
          ? ' data-bg="' + esc(cld(c.tessera, larghezzaTessera)) + '"' : '';
        return '<a class="tessera" href="categoria.html?c=' + encodeURIComponent(c.id) + '">' +
          '<div class="tessera-foto"' + sfondo + '></div>' +
          '<div class="tessera-velo"></div>' +
          '<div class="tessera-dentro">' +
            '<span class="tessera-num">' + romano(i) + '</span>' +
            '<span class="tessera-titolo">' + esc(c.titolo) + '</span>' +
            /* in home la frase della categoria (fraseHome), altrimenti il sottotitolo;
               il sottotitolo resta quello delle altre pagine */
            '<span class="tessera-sub">' + esc(c.fraseHome || c.sottotitolo) + '</span>' +
          '</div>' +
        '</a>';
      }).join("") +
      '</div>';
  }

  /* sfondi Cloudinary caricati pigramente: tessere appena costruite,
     e qualunque altro [data-bg] già presente nella pagina (es. banner-estate-img);
     esclude le immagini della galleria dell'intestazione, che hanno la loro
     logica dedicata (caricamento e rotazione) più sopra */
  impostaSfondiPigri(document.querySelectorAll("[data-bg]:not(.hero-img)"), cldLarghezza(window.innerWidth, 1600));

  /* invito principale: il Concierge in evidenza */
  const invC = document.getElementById("invito-concierge-principale");
  if (invC) {
    invC.innerHTML =
      '<div class="concierge-invito-principale anima d2">' +
        '<p class="cip-occhiello">Non sai da dove iniziare?</p>' +
        '<h2 class="cip-titolo">Il Concierge ti aiuta a scegliere in trenta secondi</h2>' +
        '<button class="cip-bottone" id="cip-apri" type="button">Iniziamo →</button>' +
      '</div>';
  }

  /* invito a leggere il racconto */
  const inv = document.getElementById("invito-racconto");
  if (inv && T42.racconto) {
    inv.innerHTML =
      '<a class="racconto-invito anima d2" href="racconto.html">' +
        '<span class="ri-occhiello">' + esc(T42.racconto.occhiello || "Il racconto") + '</span>' +
        '<span class="ri-titolo">' + esc(T42.racconto.titolo) + '</span>' +
        '<span class="ri-azione">Leggi →</span>' +
      '</a>';
  }

  /* invito alla guida ai ristoranti */
  const invG = document.getElementById("invito-guida");
  if (invG) {
    invG.innerHTML =
      '<a class="racconto-invito invito-guida anima d2" href="guida.html">' +
        '<span class="ri-occhiello">La guida</span>' +
        '<span class="ri-titolo">Cerca tra i ristoranti per nome o regione</span>' +
        '<span class="ri-azione">Cerca →</span>' +
      '</a>';
  }

  /* invito alla directory hotel */
  const invH = document.getElementById("invito-hotel");
  if (invH) {
    invH.innerHTML =
      '<a class="racconto-invito invito-guida anima d3" href="hotel.html">' +
        '<span class="ri-occhiello">Gli alberghi</span>' +
        '<span class="ri-titolo">Cerca tra gli alberghi per nome o provincia</span>' +
        '<span class="ri-azione">Cerca →</span>' +
      '</a>';
  }

  const invI = document.getElementById("invito-itinerari");
  if (invI) {
    invI.innerHTML =
      '<a class="racconto-invito invito-guida anima d3" href="itinerari.html">' +
        '<span class="ri-occhiello">Gli itinerari</span>' +
        '<span class="ri-titolo">Percorsi di più giorni, in Italia e non solo</span>' +
        '<span class="ri-azione">Scopri →</span>' +
      '</a>';
  }

  /* invito agli escape */
  const invE = document.getElementById("invito-escape");
  if (invE) {
    invE.innerHTML =
      '<a class="racconto-invito anima d3" href="escape-elenco.html">' +
        '<span class="ri-occhiello">Escape</span>' +
        '<span class="ri-titolo">Weekend fuori rotta, due o tre giorni alla volta</span>' +
        '<span class="ri-azione">Parti →</span>' +
      '</a>';
  }

  /* invito alla mappa */
  const invM = document.getElementById("invito-mappa");
  if (invM) {
    invM.innerHTML =
      '<a class="racconto-invito invito-mappa anima d3" href="mappa.html">' +
        '<span class="ri-occhiello">La mappa</span>' +
        '<span class="ri-titolo">Tutte le località in un colpo d’occhio</span>' +
        '<span class="ri-azione">Esplora →</span>' +
      '</a>';
  }

  /* invito alla pagina delle clip (non è nel menu) */
  const invV = document.getElementById("invito-movimento");
  if (invV) {
    invV.innerHTML =
      '<a class="racconto-invito invito-movimento anima d3" href="in-movimento.html">' +
        '<span class="ri-occhiello">In movimento</span>' +
        '<span class="ri-titolo">Le clip di Viaggioperdue</span>' +
        '<span class="ri-azione">Guarda →</span>' +
      '</a>';
  }

  costruisciPie(s);
}

/* ----------- COSTRUZIONE DI UNA PAGINA CATEGORIA ----------- */
function costruisciCategoria() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("c") || "locande";
  const cat = T42.categorie.find(function (c) { return c.id === id; }) || T42.categorie[0];
  const schede = (T42.schede[cat.id] || []);

  document.title = cat.titolo + " · " + T42.sito.nome;

  const intest = document.getElementById("cat-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html">Riprendi il viaggio</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">' + esc(cat.titolo) + '</h1>' +
      '<p class="anima d3">' + esc(cat.sottotitolo) + '</p>' +
      (cat.intro ? '<p class="cat-intro anima d3">' + escV(cat.intro) + '</p>' : '') +
      (cat.manifesto ? '<a class="cat-manifesto-link anima d3" href="manifesto.html?c=' + encodeURIComponent(cat.id) + '">' + esc(cat.manifesto.titolo) + ' →</a>' : '') +
      (cat.guidaLink ? '<a class="cat-manifesto-link anima d3" href="guida.html">Cerca nella nostra guida ai ristoranti →</a>' : '') +
      (cat.hotelLink ? '<a class="cat-manifesto-link anima d3" href="hotel.html">Cerca nella nostra guida agli alberghi →</a>' : '');
  }

  const elenco = document.getElementById("elenco");
  if (elenco) {
    if (!schede.length) {
      elenco.classList.remove("elenco");
      elenco.innerHTML = '<div class="vuoto">Presto nuovi suggerimenti.</div>';
    } else {
      elenco.innerHTML = schede.map(function (v, i) {
        return scheda(v, i, cat.id);
      }).join("");
    }
  }


  costruisciPie(T42.sito);
}

/* ----------- UNA SINGOLA SCHEDA ----------- */
function etichettaTelefono(catId) {
  /* Ristoranti e Locande si prenotano; Vignaioli, Artigiani e Luoghi si chiamano */
  return (catId === "trattorie" || catId === "locande") ? "Prenota · Chiama" : "Chiama";
}

function scheda(v, i, catId) {
  /* foto */
  let foto;
  if (v.prestoOnline) {
    /* foto generica della categoria per i vignaioli in attesa */
    const cat = T42.categorie.find(function(c) { return c.id === catId; });
    const fotoGenerica = "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_6641_u04w0c";
    if (fotoGenerica) {
      foto = '<div class="scheda-foto"><img src="' + esc(cld(fotoGenerica, 800)) +
             '" srcset="' + esc(cldSrcset(fotoGenerica, [480, 800, 1200])) +
             '" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 515px" decoding="async"' +
             ' alt="' + esc(v.titolo) + '" loading="lazy" style="filter:brightness(.7) saturate(.6)"></div>';
    } else {
      foto = '<div class="scheda-foto vuota"></div>';
    }
  } else if (v.immagine && v.immagine.trim() !== "") {
    foto = '<div class="scheda-foto"><img src="' + esc(cld(v.immagine, 800)) +
           '" srcset="' + esc(cldSrcset(v.immagine, [480, 800, 1200])) +
           '" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 515px" decoding="async"' +
           ' alt="' + esc(v.titolo) + '" loading="lazy"></div>';
  } else {
    foto = '<div class="scheda-foto vuota"></div>';
  }

  /* pulsanti */
  let azioni = "";
  if (v.prestoOnline) {
    azioni = '<div class="azioni"><span class="presto-online">Presto online.</span></div>';
  } else {
    if (v.telefono && v.telefono.trim() !== "") {
      azioni += '<a class="btn btn--pieno" href="tel:' + esc(v.telefono.replace(/[^\d+]/g, "")) + '">' + etichettaTelefono(catId) + '</a>';
    }
    if (v.cellulare && v.cellulare.trim() !== "") {
      azioni += '<a class="btn" href="tel:' + esc(v.cellulare.replace(/[^\d+]/g, "")) + '">Cellulare</a>';
    }
    if (v.mappa && v.mappa.trim() !== "") {
      azioni += '<a class="btn" href="' + urlMappa(v.mappa, v.lat, v.lng) + '" target="_blank" rel="noopener">Apri la mappa</a>';
    }
    if (v.web && v.web.trim() !== "") {
      azioni += '<a class="btn" href="' + esc(v.web) + '" target="_blank" rel="noopener">Sito web</a>';
    }
    if (v.email && v.email.trim() !== "") {
      azioni += '<a class="btn" href="mailto:' + esc(v.email) + '">Scrivi</a>';
    }
    if (v.storia && v.storia.trim() !== "") {
      azioni += '<a class="btn btn--storia" href="storia.html?s=' + encodeURIComponent(v.storia) + '">Leggi la storia →</a>';
    }
    if (azioni) azioni = '<div class="azioni">' + azioni + '</div>';
  }

  const ritardo = "d" + Math.min(i + 1, 6);

  const testo =
    '<div class="scheda-testo">' +
      (v.luogo ? '<div class="luogo">' + esc(v.luogo) + '</div>' : '') +
      '<h2>' + esc(v.titolo) + '</h2>' +
      (v.prestoOnline
        ? '<p class="presto-online">Presto online.</p>'
        : (v.sommario ? '<p class="sommario">' + esc(v.sommario) + '</p>' : '') +
          (v.testo ? '<p class="corpo">' + escV(v.testo) + '</p>' : '') +
          azioni
      ) +
    '</div>';

  return '<article class="scheda anima ' + ritardo + '">' + foto + testo + '</article>';
}

/* ----------- PIÈ DI PAGINA (comune) ----------- */
function costruisciPie(s) {
  const pie = document.getElementById("pie");
  if (!pie) return;
  let ig = "";
  if (s.instagram && s.instagram.trim() !== "") {
    ig = '<a href="' + esc(s.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram" class="ig-link"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg></a> · ';
  }
  const marchio = (s.logo && s.logo.trim() !== "")
    ? '<img class="logo-pie" width="1010" height="550" src="' + esc(s.logo) + '" alt="' + esc(s.nome) + '">'
    : '<div class="marchio">' + esc(s.nome) + '</div>';
  /* «Home» in tutte le pagine tranne la home ("./index.html" e non
     "index.html", che ritorno.js riscriverebbe in «Riprendi il viaggio»);
     «Torna su» solo sulla home, verso l'intestazione in cima (#hero);
     «Chi siamo» in tutte tranne chisiamo.html */
  const pagina = (document.body && document.body.dataset.pagina) || "";
  const linkPie = [];
  if (pagina !== "home") linkPie.push('<a href="./index.html">Home</a>');
  else linkPie.push('<a href="#hero">Torna su</a>');
  if (pagina !== "chisiamo") linkPie.push('<a href="chisiamo.html">Chi siamo</a>');
  linkPie.push('<a href="mailto:info@viaggioperdue.com">Scrivici</a>');
  pie.innerHTML =
    marchio +
    '<div class="righe">' + ig + 'Viaggio<em>per</em>due<br>' +
    'Destinazioni oltre i luoghi comuni.</div>' +
    '<div class="pie-link">' + linkPie.join(' <span class="pie-sep">·</span> ') + '</div>';

  /* riga dei diritti, in fondo al footer (dopo Privacy e Cookie Policy):
     «© 2026» nel 2026, poi «© 2026–ANNO» con l'anno corrente e il
     trattino corto (U+2013); sotto i 720 px va su due righe, così resta
     stretta al centro e non finisce sotto il pulsante del concierge */
  const footer = pie.closest("footer");
  if (footer) {
    const anno = new Date().getFullYear();
    const periodo = anno > 2026 ? "2026\u2013" + anno : "2026";
    let diritti = footer.querySelector(".pie-diritti");
    if (!diritti) {
      diritti = document.createElement("p");
      diritti.className = "pie-diritti";
      footer.appendChild(diritti);
    }
    diritti.innerHTML = '<span>\u00a9 ' + periodo + ' ' + esc(s.nome) + '.</span> <span>Tutti i diritti riservati.</span>';
  }
}

/* ----------- COSTRUZIONE DELLA PAGINA RACCONTO ----------- */
function costruisciRacconto() {
  const r = T42.racconto || { titolo: "", paragrafi: [] };
  document.title = (r.titolo || "Racconto") + " · " + T42.sito.nome;

  const intest = document.getElementById("racconto-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html" aria-label="Home">' + '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg>' + '</a>' +
      '<div class="occhiello anima d1">' + esc(r.occhiello || "Il racconto") + '</div>' +
      '<h1 class="anima d2">' + esc(r.titolo) + '</h1>';
  }

  const corpo = document.getElementById("racconto-corpo");
  if (corpo) {
    corpo.innerHTML = (r.paragrafi || []).map(function (p, i) {
      const cls = (i === 0) ? "rp rp-prima" : "rp";
      return '<p class="' + cls + '">' + escV(p) + '</p>';
    }).join("") +
    '<div class="rp-firma">- Viaggioperdue · T42</div>';
  }

  costruisciPie(T42.sito);
}

/* ----------- PAGINA MANIFESTO DI CATEGORIA («Chi sono…») ----------- */
function costruisciManifesto() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("c") || "vignaioli";
  const cat = T42.categorie.find(function (c) { return c.id === id; }) || T42.categorie[0];
  const m = cat.manifesto;
  if (!m) { document.title = cat.titolo + " · " + T42.sito.nome; }

  document.title = (m ? m.titolo : cat.titolo) + " · " + T42.sito.nome;

  const intest = document.getElementById("manifesto-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="categoria.html?c=' + encodeURIComponent(cat.id) + '">Torna a ' + esc(cat.titolo) + '</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">' + esc(m ? m.titolo : cat.titolo) + '</h1>' +
      (m && m.sottotitolo ? '<p class="racconto-sub anima d3">' + escV(m.sottotitolo) + '</p>' : '');
  }

  const corpo = document.getElementById("manifesto-corpo");
  if (corpo && m) {
    corpo.innerHTML = (m.paragrafi || []).map(function (p, i) {
      const cls = (i === 0) ? "rp rp-prima" : "rp";
      return '<p class="' + cls + '">' + escV(p) + '</p>';
    }).join("") +
    '<div class="rp-firma">- Viaggioperdue · T42</div>';
  }

  costruisciPie(T42.sito);
}

/* ----------- COSTRUZIONE DELLA PAGINA MAPPA ----------- */
function costruisciMappa() {
  document.title = "Mappa · " + T42.sito.nome;

  const intest = document.getElementById("mappa-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html" aria-label="Home">' + '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg>' + '</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">La mappa</h1>' +
      '<p class="anima d3">I luoghi raccontati da Viaggioperdue, su una sola mappa.</p>';
  }

  /* colore per categoria */
  const colori = {
    locande:   "#1f4e8c",
    trattorie: "#b23a3a",
    luoghi:    "#2e7d6b",
    artigiani: "#9a6a2f",
    vignaioli: "#6a3d7a"
  };

  /* raccogli tutti i punti con coordinate valide */
  const punti = [];
  T42.categorie.forEach(function (c) {
    (T42.schede[c.id] || []).forEach(function (v) {
      if (typeof v.lat === "number" && typeof v.lng === "number") {
        punti.push({ cat: c.id, catTitolo: c.titolo, v: v });
      }
    });
  });

  /* legenda */
  const leg = document.getElementById("mappa-legenda");
  if (leg) {
    leg.innerHTML = T42.categorie.map(function (c) {
      return '<span class="leg-voce"><span class="leg-punto" style="background:' + (colori[c.id] || "#1f4e8c") + '"></span>' + esc(c.titolo) + '</span>';
    }).join("");
  }

  /* inizializza la mappa Leaflet */
  const mappa = L.map("mappa", { scrollWheelZoom: false }).setView([42.5, 12.5], 6);
  window.T42mappa = mappa;
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap"
  }).addTo(mappa);

  const bounds = [];
  punti.forEach(function (p) {
    const col = colori[p.cat] || "#1f4e8c";
    const icona = L.divIcon({
      className: "t42-pin",
      html: '<span style="background:' + col + '"></span>',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    const m = L.marker([p.v.lat, p.v.lng], { icon: icona }).addTo(mappa);
    const dest = urlMappa(p.v.mappa || p.v.titolo, p.v.lat, p.v.lng);
    m.bindPopup(
      '<div class="pop-oc">' + esc(p.catTitolo) + '</div>' +
      '<div class="pop-tit">' + esc(p.v.titolo) + '</div>' +
      (p.v.luogo ? '<div class="pop-luogo">' + esc(p.v.luogo) + '</div>' : '') +
      '<a class="pop-btn" href="' + dest + '" target="_blank" rel="noopener">Apri la mappa</a>'
    );
    bounds.push([p.v.lat, p.v.lng]);
  });

  if (bounds.length > 1) {
    mappa.fitBounds(bounds, { padding: [40, 40] });
  } else if (bounds.length === 1) {
    mappa.setView(bounds[0], 9);
  }

  costruisciPie(T42.sito);
}

/* ----------- COSTRUZIONE DELLA PAGINA STORIA (luogo) ----------- */

/* meta description di una storia, solo dai dati: nome e luogo della scheda,
   sommario (o sottotitolo), ed eventualmente frasi intere del primo paragrafo
   per arrivare a 120-160 caratteri; niente trattini lunghi, niente ripetizioni */
function descrizioneStoria(s, scheda) {
  const MIN = 120, MAX = 160;
  function pulisci(t) { return String(t || "").replace(/\s+-\s+|\s*–\s*/g, ", ").replace(/\s*·\s*/g, ", ").replace(/\s+/g, " ").trim(); }
  function chiudi(t) { return t && !/[.!?…]$/.test(t) ? t + "." : t; }
  const nome = pulisci((scheda && scheda.titolo) || s.titolo);
  /* del luogo si tengono solo le parti che non ripetono il nome */
  const luogo = pulisci(scheda && scheda.luogo).split(", ").filter(function (x) {
    return x && nome.toLowerCase().indexOf(x.toLowerCase()) === -1;
  }).join(", ");
  let sommario = chiudi(pulisci((scheda && scheda.sommario) || s.sottotitolo));
  /* sommario troppo lungo: si tiene la prima frase intera, fino ai due punti */
  if (sommario.length > MAX && /[:;]/.test(sommario)) sommario = chiudi(sommario.split(/\s*[:;]\s*/)[0]);
  const sottotitolo = chiudi(pulisci(s.sottotitolo));
  /* frasi intere del primo paragrafo, senza spezzare sulle abbreviazioni (St. Moritz) */
  const testo = pulisci((s.paragrafi || []).filter(function (p) { return p.indexOf("§") !== 0; })[0]);
  const frasi = (testo.match(/[^.!?]+(?:[.!?]+|$)/g) || []).reduce(function (acc, f) {
    if (acc.length && /\b[A-Z][a-z]{0,3}\.$/.test(acc[acc.length - 1].trim())) acc[acc.length - 1] += f; else acc.push(f);
    return acc;
  }, []).map(function (f) { return f.trim(); }).filter(function (f) { return /[.!?]$/.test(f); });
  /* nessuna parte aggiunta deve ripetere tre parole di fila di un'altra */
  function terne(t) {
    const p = t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean), r = [];
    for (let i = 0; i + 2 < p.length; i++) r.push(p[i] + " " + p[i + 1] + " " + p[i + 2]);
    return r;
  }
  function sovrapposte(a, b) { const ta = terne(a); return terne(b).some(function (t) { return ta.indexOf(t) !== -1; }); }
  const teste = [nome + (luogo ? ", " + luogo : "") + ". ", sottotitolo && sottotitolo !== sommario ? sottotitolo + " " : null, nome + ". ", ""];
  let migliore = "";
  for (const testa of teste) {
    if (testa === null || (testa && sovrapposte(testa, sommario))) continue;
    let d = testa + sommario;
    for (const f of frasi) {
      if (d.length >= MIN) break;
      if (sovrapposte(d, f)) continue;
      if ((d + " " + f).length <= MAX) d = d + " " + f; else break;
    }
    if (d.length >= MIN && d.length <= MAX) return d;
    if (d.length <= MAX && d.length > migliore.length) migliore = d;
  }
  if (migliore) return migliore;
  return sommario.slice(0, MAX - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "") + "…";
}

/* scrive la meta description (e og:/twitter:description, se la pagina le ha) */
function impostaDescrizione(testo) {
  if (!testo) return;
  let m = document.querySelector('meta[name="description"]');
  if (!m) {
    m = document.createElement("meta");
    m.setAttribute("name", "description");
    document.head.appendChild(m);
  }
  m.setAttribute("content", testo);
  document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]').forEach(function (x) {
    x.setAttribute("content", testo);
  });
}

function costruisciStoria() {
  const params = new URLSearchParams(window.location.search);
  const chiave = params.get("s") || "";
  const s = (T42.storie && T42.storie[chiave]) ? T42.storie[chiave] : null;

  /* trova la scheda collegata (per galleria e contatti) */
  let scheda = null, catId = null;
  T42.categorie.forEach(function (c) {
    (T42.schede[c.id] || []).forEach(function (v) {
      if (v.storia === chiave) { scheda = v; catId = c.id; }
    });
  });

  if (!s) {
    const corpo = document.getElementById("storia-corpo");
    if (corpo) corpo.innerHTML = '<div class="vuoto">Storia non trovata.</div>';
    costruisciPie(T42.sito);
    return;
  }

  /* se prestoOnline, mostra solo il messaggio */
  impostaDescrizione(descrizioneStoria(s, scheda));

  /* testo alternativo delle foto: nome e luogo della scheda (le foto non hanno didascalie) */
  const nomeFoto = (scheda && scheda.titolo) || s.titolo;
  const altFoto = nomeFoto + (scheda && scheda.luogo ? ", " + scheda.luogo : "");
  function altNumerato(i, n) { return n > 1 ? altFoto + ", foto " + (i + 1) + " di " + n : altFoto; }

  if (scheda && scheda.prestoOnline) {
    document.title = scheda.titolo + " · " + T42.sito.nome;
    const corpo = document.getElementById("storia-corpo");
    if (corpo) corpo.innerHTML =
      '<div class="presto-online-pagina">' +
        '<p class="presto-online-nome">' + esc(scheda.titolo) + '</p>' +
        '<p class="presto-online-msg">Presto online.</p>' +
      '</div>';
    costruisciPie(T42.sito);
    return;
  }

  document.title = s.titolo + " · " + T42.sito.nome;

  const intest = document.getElementById("storia-intestazione");
  if (intest) {
    const ritorno = catId
      ? '<a class="ritorno" href="categoria.html?c=' + catId + '">Torna a ' + esc(catId === "trattorie" ? "Ristoranti" : cap(catId)) + '</a>'
      : '<a class="ritorno" href="index.html" aria-label="Home">' + '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg>' + '</a>';
    intest.innerHTML =
      ritorno +
      '<div class="occhiello anima d1">' + esc(s.occhiello || "") + '</div>' +
      '<h1 class="anima d2">' + esc(s.titolo) + '</h1>' +
      (s.sottotitolo ? '<p class="storia-sub anima d3">' + esc(s.sottotitolo) + '</p>' : '');
  }

  /* foto di copertina */
  const cop = document.getElementById("storia-copertina");
  if (cop) {
    const galleriaCop = (s.copertinaGalleria && s.copertinaGalleria.length) ? s.copertinaGalleria : (s.copertina ? [s.copertina] : []);
    if (galleriaCop.length) {
      /* le foto 2-N della galleria di copertina nascono senza src/srcset (li tengono
         data-src e data-srcset): si scaricano dopo il load della finestra e solo se la
         rotazione parte, così non tolgono banda alla prima, che è l'LCP */
      cop.innerHTML = galleriaCop.map(function (url, i) {
        const differita = i > 0;
        const attr = function (nome, valore) { return ' ' + (differita ? 'data-' : '') + nome + '="' + esc(valore) + '"'; };
        const img = '<img' + (i === 0 ? ' class="attiva"' : '') +
          attr("src", cld(url, 800)) +
          attr("srcset", cldSrcset(url, [480, 800, 1200, 1600])) +
          ' sizes="(max-width: 760px) 100vw, 704px" decoding="async"' +
          (i === 0 ? ' fetchpriority="high"' : '') +
          ' alt="' + esc(altNumerato(i, galleriaCop.length)) + '">';
        /* telefoni in verticale: stessa scelta di larghezza, immagine ritagliata lato server */
        const ritaglio = cldRitaglioSrcset(url, [480, 800, 1200, 1600]);
        return ritaglio
          ? '<picture><source media="' + RITAGLIO_MEDIA + '"' + attr("srcset", ritaglio) + ' sizes="(max-width: 760px) 100vw, 704px">' + img + '</picture>'
          : img;
      }).join('');
      if (galleriaCop.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const immaginiCop = cop.querySelectorAll("img");
        /* stato di ogni foto: "pronta" solo quando è caricata e decodificata (la
           dissolvenza non mostra mai un'immagine a metà), "errore" se non arriva */
        const stato = Array.prototype.map.call(immaginiCop, function (img, i) { return i === 0 ? "pronta" : "attesa"; });
        function avviaCaricamento() {
          Array.prototype.forEach.call(immaginiCop, function (img, i) {
            if (i === 0) return;
            const fonte = img.parentElement.tagName === "PICTURE" ? img.parentElement.querySelector("source") : null;
            if (fonte && fonte.dataset.srcset) { fonte.srcset = fonte.dataset.srcset; fonte.removeAttribute("data-srcset"); }
            if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute("data-srcset"); }
            if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
            img.decode().then(function () {
              stato[i] = img.complete && img.naturalWidth > 0 ? "pronta" : "errore";
            }, function () { stato[i] = "errore"; });
          });
        }
        if (document.readyState === "complete") avviaCaricamento();
        else window.addEventListener("load", avviaCaricamento, { once: true });
        let indiceCop = 0;
        setInterval(function () {
          /* la foto successiva in ordine, saltando quelle che non sono arrivate */
          let prossimo = (indiceCop + 1) % immaginiCop.length;
          while (prossimo !== indiceCop && stato[prossimo] === "errore") prossimo = (prossimo + 1) % immaginiCop.length;
          /* ancora in caricamento: si salta il giro, resta la foto di ora */
          if (prossimo === indiceCop || stato[prossimo] !== "pronta") return;
          immaginiCop[indiceCop].classList.remove("attiva");
          indiceCop = prossimo;
          immaginiCop[indiceCop].classList.add("attiva");
        }, 5000);
      }
    } else { cop.style.display = "none"; }
  }

  /* video opzionale dopo la copertina: Vimeo ("id" o "id/hash") nel lettore
     al tocco, con poster videoPoster o la copertina; YouTube resta un link */
  const vid = document.getElementById("storia-video");
  const vimeoStoria = typeof s.vimeo === "string" ? s.vimeo.match(/^(\d+)(?:\/([0-9a-f]+))?$/i) : null;
  const posterStoria = s.videoPoster || s.copertina;
  if (vid && vimeoStoria && typeof posterStoria === "string" && posterStoria) {
    vid.innerHTML = '<div class="escape-video storia-video-lettore">' + htmlAvvioVimeo(posterStoria) + '</div>';
    attivaLettoreVimeo(vid.firstChild, vimeoStoria[1], vimeoStoria[2], s.titolo);
  } else if (vid) {
    if (s.video || s.vimeo) {
      const videoUrl = s.vimeo ? 'https://vimeo.com/' + esc(s.vimeo) : 'https://youtu.be/' + esc(s.video);
      vid.innerHTML = '<div class="storia-video-link">' +
        '<a class="btn btn--storia" href="' + videoUrl + '" target="_blank" rel="noopener">Guarda il video →</a>' +
        '</div>';
    } else { vid.style.display = "none"; }
  }

  /* corpo: i paragrafi che iniziano con § diventano sottotitoli */
  const corpo = document.getElementById("storia-corpo");
  if (corpo) {
    let html = "";
    /* epigrafe opzionale in apertura */
    if (s.epigrafe && s.epigrafe.testo) {
      html += '<blockquote class="epigrafe">' +
        '<p class="epigrafe-testo">' + esc(s.epigrafe.testo) + '</p>' +
        (s.epigrafe.fonte ? '<p class="epigrafe-fonte">' + esc(s.epigrafe.fonte) + '</p>' : '') +
        '</blockquote>';
    }
    let primaFatta = false;
    html += (s.paragrafi || []).map(function (p) {
      if (p.indexOf("§") === 0) {
        return '<h2 class="storia-h2">' + esc(p.replace(/^§\s*/, "")) + '</h2>';
      }
      const primo = !primaFatta;
      primaFatta = true;
      return '<p class="rp' + (primo ? ' rp-prima' : '') + '">' + escV(p) + '</p>';
    }).join("");
    /* il link si costruisce dalla sola chiave in dati.js: storia.html non carica
       itinerari.js; che l'itinerario esista lo verifica controlla-dati */
    if (s.itinerarioCollegato) {
      html += '<p class="itin-rimando"><a href="itinerario.html?i=' + encodeURIComponent(s.itinerarioCollegato) + '">Leggi l\'itinerario completo, giorno per giorno →</a></p>';
    }
    if (s.itinerariIndice) {
      html += '<p class="itin-rimando"><a href="itinerari.html">Scopri i quattro itinerari →</a></p>';
    }
    corpo.innerHTML = html;
  }

  /* galleria dalla scheda collegata */
  const gal = document.getElementById("storia-galleria");
  if (gal && scheda && scheda.galleria && scheda.galleria.length) {
    gal.innerHTML =
      '<h2 class="storia-h2">Le immagini</h2><div class="storia-griglia">' +
      scheda.galleria.map(function (src, i) {
        return '<figure><img src="' + esc(cldGalleria(src)) + '" loading="lazy" decoding="async" alt="' + esc(altNumerato(i, scheda.galleria.length)) + '"></figure>';
      }).join("") + '</div>';
  }

  /* contatti in chiusura */
  const cont = document.getElementById("storia-contatti");
  if (cont && scheda) {
    let righe = [];
    if (scheda.luogo) righe.push(esc(scheda.luogo));
    let btn = [];
    if (scheda.telefono) btn.push('<a class="btn btn--pieno" href="tel:' + esc(scheda.telefono.replace(/[^\d+]/g,"")) + '">' + etichettaTelefono(catId) + '</a>');
    if (scheda.cellulare) btn.push('<a class="btn" href="tel:' + esc(scheda.cellulare.replace(/[^\d+]/g,"")) + '">Cellulare</a>');
    if (scheda.mappa) {
      btn.push('<a class="btn" href="' + urlMappa(scheda.mappa, scheda.lat, scheda.lng) + '" target="_blank" rel="noopener">Apri la mappa</a>');
    }
    if (scheda.web) btn.push('<a class="btn" href="' + esc(scheda.web) + '" target="_blank" rel="noopener">Sito web</a>');
    if (scheda.email) btn.push('<a class="btn" href="mailto:' + esc(scheda.email) + '">Scrivi</a>');
    cont.innerHTML =
      '<div class="storia-contatti-box">' +
        '<div class="scc-nome">' + esc(scheda.titolo) + '</div>' +
        (righe.length ? '<div class="scc-luogo">' + righe.join(" · ") + '</div>' : '') +
        '<div class="azioni" style="justify-content:center;">' + btn.join("") + '</div>' +
      '</div>';
  }  costruisciPie(T42.sito);
}

/* ----------- COSTRUZIONE DELLA PAGINA INDICE ITINERARI ----------- */
function costruisciItinerari() {
  document.title = "Gli itinerari · " + T42.sito.nome;

  const intest = document.getElementById("cat-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html">Riprendi il viaggio</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">Gli itinerari</h1>' +
      '<p class="anima d3">Percorsi di più giorni, appunti di viaggio da seguire passo dopo passo.</p>';
  }

  const elenco = document.getElementById("elenco");
  if (elenco) {
    const chiavi = Object.keys(T42.itinerari || {});
    if (!chiavi.length) {
      elenco.classList.remove("elenco");
      elenco.innerHTML = '<div class="vuoto">Presto nuovi itinerari.</div>';
    } else {
      elenco.innerHTML = chiavi.map(function (k, i) {
        return schedaItinerario(T42.itinerari[k], k, i);
      }).join("");
    }
  }

  costruisciPie(T42.sito);
}

function schedaItinerario(it, chiave, i) {
  const foto = (it.copertina && it.copertina.trim() !== "")
    ? '<div class="scheda-foto"><img src="' + esc(cld(it.copertina, 800)) +
        '" srcset="' + esc(cldSrcset(it.copertina, [480, 800, 1200])) +
        '" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 515px" decoding="async"' +
        ' alt="' + esc(it.titolo) + '" loading="lazy"></div>'
    : '<div class="scheda-foto vuota"></div>';

  const ritardo = "d" + Math.min(i + 1, 6);

  const numGiorni = (it.percorso && it.percorso.giorni) ? it.percorso.giorni.length : (it.giorni ? it.giorni.length : null);
  const etichettaGiorni = numGiorni ? numGiorni + (numGiorni === 1 ? " giorno" : " giorni") : "";

  const testo =
    '<div class="scheda-testo">' +
      (it.regione ? '<div class="luogo">' + esc(it.regione) + (etichettaGiorni ? " · " + esc(etichettaGiorni) : "") + '</div>' : '') +
      '<h2>' + esc(it.titolo) + '</h2>' +
      (it.sottotitolo ? '<p class="sommario">' + esc(it.sottotitolo) + '</p>' : '') +
      '<div class="azioni"><a class="btn btn--pieno" href="itinerario.html?i=' + encodeURIComponent(chiave) + '">Parti →</a></div>' +
    '</div>';

  return '<article class="scheda anima ' + ritardo + '">' + foto + testo + '</article>';
}

/* ----------- COSTRUZIONE DELL'ELENCO ESCAPE ----------- */
function schedaEscape(es, chiave, i) {
  const foto = (es.copertina && es.copertina.trim() !== "")
    ? '<div class="scheda-foto"><img src="' + esc(cld(es.copertina, 800)) +
        '" srcset="' + esc(cldSrcset(es.copertina, [480, 800, 1200])) +
        '" sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 515px" decoding="async"' +
        ' alt="' + esc(es.titolo) + '" loading="lazy"></div>'
    : '<div class="scheda-foto vuota"></div>';

  const ritardo = "d" + Math.min(i + 1, 6);

  const testo =
    '<div class="scheda-testo">' +
      (es.occhiello ? '<div class="luogo">' + esc(es.occhiello) + '</div>' : '') +
      '<h2>' + esc(es.titolo) + '</h2>' +
      (es.sottotitolo ? '<p class="sommario">' + esc(es.sottotitolo) + '</p>' : '') +
      '<div class="azioni"><a class="btn btn--pieno" href="escape.html?e=' + encodeURIComponent(chiave) + '">Parti →</a></div>' +
    '</div>';

  return '<article class="scheda anima ' + ritardo + '">' + foto + testo + '</article>';
}

function costruisciEscapeElenco() {
  document.title = "Escape · " + T42.sito.nome;

  const intest = document.getElementById("cat-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html">Riprendi il viaggio</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">Escape</h1>' +
      '<p class="anima d3">Weekend fuori rotta, due o tre giorni alla volta.</p>';
  }

  const elenco = document.getElementById("elenco");
  if (elenco) {
    const chiavi = Object.keys(T42.escape || {});
    if (!chiavi.length) {
      elenco.classList.remove("elenco");
      elenco.innerHTML = '<div class="vuoto">Presto nuovi Escape.</div>';
    } else {
      elenco.innerHTML = chiavi.map(function (k, i) {
        return schedaEscape(T42.escape[k], k, i);
      }).join("");
    }
  }

  costruisciPie(T42.sito);
}

/* ----------- PAGINA «IN MOVIMENTO» (in-movimento.html) -----------
   Le clip Vimeo già presenti nei dati, senza un elenco a parte: racconti
   (vimeo "id" o "id/hash", poster videoPoster o copertina), Escape (video
   con vimeo, hash e poster) e itinerari (come i racconti, titolo videoTitolo).
   Stesse condizioni dei lettori delle singole pagine; YouTube escluso.
   Ordine per numero Vimeo decrescente: le ultime caricate in alto. */
function clipInMovimento() {
  const forma = /^(\d+)(?:\/([0-9a-f]+))?$/i;
  const clip = [];
  const storie = T42.storie || {};
  Object.keys(storie).forEach(function (k) {
    const s = storie[k];
    const m = typeof s.vimeo === "string" ? s.vimeo.match(forma) : null;
    const poster = s.videoPoster || s.copertina;
    if (m && typeof poster === "string" && poster) clip.push({ id: m[1], hash: m[2], poster: poster,
      titolo: s.titolo, luogo: s.sottotitolo, href: "storia.html?s=" + encodeURIComponent(k), azione: "Leggi il racconto" });
  });
  const escape = T42.escape || {};
  Object.keys(escape).forEach(function (k) {
    const es = escape[k], v = es.video;
    if (v && /^\d+$/.test(v.vimeo || "") && /^https:\/\//.test(v.poster || "")) clip.push({ id: v.vimeo, hash: v.hash,
      poster: /^https:\/\//.test(v.anteprimaClip || "") ? v.anteprimaClip : v.poster,
      titolo: v.titolo || es.titolo, luogo: es.regione, href: "escape.html?e=" + encodeURIComponent(k), azione: "Apri l'Escape" });
  });
  const itinerari = T42.itinerari || {};
  Object.keys(itinerari).forEach(function (k) {
    const it = itinerari[k];
    const m = typeof it.vimeo === "string" ? it.vimeo.match(forma) : null;
    const poster = it.videoPoster || it.copertina;
    if (m && typeof poster === "string" && poster) clip.push({ id: m[1], hash: m[2], poster: poster,
      titolo: it.videoTitolo || it.titolo, luogo: it.regione, href: "itinerario.html?i=" + encodeURIComponent(k), azione: "Segui l'itinerario" });
  });
  return clip.sort(function (a, b) { return Number(b.id) - Number(a.id); });
}

function costruisciInMovimento() {
  document.title = "In movimento · " + T42.sito.nome;

  const intest = document.getElementById("cat-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html">Riprendi il viaggio</a>' +
      '<div class="occhiello anima d1">T42 Movie</div>' +
      '<h1 class="anima d2">In movimento</h1>' +
      '<p class="anima d3">Brevi riprese dai luoghi raccontati su Viaggioperdue. Ogni clip porta alla sua storia.</p>';
  }

  const elenco = document.getElementById("movimento-elenco");
  if (elenco) {
    const clip = clipInMovimento();
    elenco.innerHTML = clip.map(function (c, i) {
      return '<article class="clip anima d' + Math.min(i + 1, 6) + '">' +
        '<div class="escape-video storia-video-lettore clip-lettore"></div>' +
        '<h2>' + esc(c.titolo) + '</h2>' +
        (c.luogo ? '<div class="luogo">' + esc(c.luogo) + '</div>' : '') +
        '<a class="btn btn--storia" href="' + esc(c.href) + '">' + esc(c.azione) + '</a>' +
      '</article>';
    }).join("");
    /* un lettore alla volta: al tocco su una clip, quelle già avviate tornano
       alla copertina (l'iframe tolto smette di suonare) */
    const scatole = elenco.querySelectorAll(".clip-lettore");
    function monta(i) {
      const box = scatole[i], c = clip[i];
      box.innerHTML = htmlAvvioVimeo(c.poster);
      box.querySelector("button").addEventListener("click", function () {
        scatole.forEach(function (altra, j) { if (j !== i && altra.querySelector("iframe")) monta(j); });
      });
      attivaLettoreVimeo(box, c.id, c.hash, c.titolo);
    }
    scatole.forEach(function (box, i) { monta(i); });
  }

  costruisciPie(T42.sito);
}

/* ----------- COSTRUZIONE DELLA PAGINA ESCAPE (dettaglio) ----------- */
/* ----------- CARICAMENTO DI SCRIPT AL VOLO (condiviso) -----------
   Una promessa per file: uno stesso file non si carica due volte, anche se lo
   chiedono insieme il secondo tempo di itinerario/escape e il concierge.
   Un file già presente nella pagina con <script src> conta come caricato.
   Se il caricamento fallisce la promessa è rifiutata (chi chiama la gestisce),
   il tag viene tolto e il file esce dalla cache: una richiesta successiva riprova. */
const _promesseScript = Object.create(null);
function caricaScript(src) {
  if (_promesseScript[src]) return _promesseScript[src];
  if (document.querySelector('script[src="' + src + '"]')) return Promise.resolve();
  const promessa = new Promise(function (resolve, reject) {
    const s = document.createElement("script");
    s.src = src;
    s.onload = function () { resolve(); };
    s.onerror = function () {
      delete _promesseScript[src];
      s.remove();
      reject(new Error("Impossibile caricare " + src));
    };
    document.body.appendChild(s);
  });
  _promesseScript[src] = promessa;
  return promessa;
}

/* ----------- SECONDO TEMPO (itinerario, escape) -----------
   guida.js e hotel.js servono solo a sezioni sotto la prima schermata: la
   pagina si disegna senza, poi i file arrivano e le sezioni si arricchiscono.
   Il caricamento parte dopo che la copertina (l'LCP) è stata disegnata, o al
   più tardi al load della finestra o 1,5 s dopo il DOMContentLoaded. */
function dopoLaCopertina(img, fatto) {
  let partito = false;
  function via() {
    if (partito) return;
    partito = true;
    fatto();
  }
  function dopoIlDisegno() {
    requestAnimationFrame(function () { setTimeout(via, 0); });
  }
  setTimeout(via, 1500);
  if (document.readyState === "complete") via();
  else window.addEventListener("load", via, { once: true });
  if (!img || img.complete) dopoIlDisegno();
  else {
    img.addEventListener("load", dopoIlDisegno, { once: true });
    img.addEventListener("error", dopoIlDisegno, { once: true });
  }
}

/* la sezione dell'#indirizzo dopo l'arricchimento: se l'indirizzo è appena
   arrivato con l'#hash (apertura della pagina o voce del menu) e chi legge non
   ha ancora scorso da sé, la pagina torna sulla sezione (anche se il salto
   animato era ancora in corso); altrimenti, se la sezione è in vista, resta
   dov'era sullo schermo */
let hashAppenaRaggiunto = location.hash.length > 1;
function sezioneHash() {
  if (location.hash.length < 2) return null;
  try { return document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return null; }
}
function ancoraHash() {
  const el = sezioneHash();
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const inVista = r.bottom > 0 && r.top < window.innerHeight;
  if (!hashAppenaRaggiunto && !inVista) return null;
  return { el: el, top: r.top, salta: hashAppenaRaggiunto };
}
/* tiene la sezione in cima per un tempo limitato (3 s): un solo salto non
   basta, perché lo scorrimento animato del browser verso l'#hash (html {
   scroll-behavior: smooth }) può essere ancora in corso e altezze sopra la
   sezione possono cambiare dopo; si ferma appena chi legge scorre o tocca */
function tieniSullHash(el) {
  const fine = performance.now() + 3000;
  function passo() {
    /* si ferma anche se l'#hash ora indica un'altra sezione (voce del menu) */
    if (!hashAppenaRaggiunto || !el.isConnected || sezioneHash() !== el || performance.now() > fine) return;
    const margine = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const scarto = el.getBoundingClientRect().top - margine;
    const inFondo = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 1;
    if (Math.abs(scarto) > 1 && !(scarto > 0 && inFondo)) el.scrollIntoView({ block: "start", behavior: "instant" });
    requestAnimationFrame(passo);
  }
  passo();
}
function riportaAllHash(ancora) {
  if (!ancora || !ancora.el.isConnected) return;
  if (ancora.salta) {
    tieniSullHash(ancora.el);
    return;
  }
  const scarto = ancora.el.getBoundingClientRect().top - ancora.top;
  if (Math.abs(scarto) >= 1) window.scrollTo({ top: window.scrollY + scarto, behavior: "instant" });
}

function avviaSecondoTempo(file, img, arricchisci) {
  window.addEventListener("hashchange", function () { hashAppenaRaggiunto = true; });
  /* scorrere o toccare la pagina: niente più ritorno all'#hash (un clic su una
     voce del menu passa di qui e poi da hashchange, che lo riattiva) */
  ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"].forEach(function (tipo) {
    window.addEventListener(tipo, function () { hashAppenaRaggiunto = false; }, { passive: true });
  });
  dopoLaCopertina(img, function () {
    Promise.all(file.map(function (f) {
      return caricaScript(f).then(function () { return true; }, function (err) {
        console.warn("[Secondo tempo]", err.message);
        return false;
      });
    })).then(function (esiti) {
      const ancora = ancoraHash();
      if (esiti.some(Boolean)) arricchisci();
      if (esiti.every(Boolean)) document.body.classList.add("completa");
      riportaAllHash(ancora);
      if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
        try { window.ScrollTrigger.refresh(); } catch (e) { console.warn("[Secondo tempo]", e); }
      }
    });
  });
}

/* riga di chip dei ristoranti citati, cercati per nome in guida (null: nessuna riga) */
function htmlRigaRistoranti(nomi, guida) {
  if (!(nomi && nomi.length && guida)) return "";
  const trovati = nomi.map(function (nomeCerca) {
    return guida.find(function (r) { return r.nome === nomeCerca; });
  }).filter(Boolean);
  if (!trovati.length) return "";
  return '<div class="itin-chip-riga">' + trovati.map(function (r) {
    return '<a class="chip-ristorante" href="' + urlMappaRistorante(r) + '" target="_blank" rel="noopener">📍 ' + esc(r.nome) + ' · ' + esc(r.luogo) + '</a>' +
      (r.web ? ' <a class="itin-link-storia" href="' + esc(r.web) + '" target="_blank" rel="noopener">Sito web →</a>' : '') +
      (r.storia ? ' <a class="itin-link-storia" href="storia.html?s=' + encodeURIComponent(r.storia) + '">Leggi la scheda →</a>' : '');
  }).join("") + '</div>';
}

/* sostituisce, nel tratto [inizio, fine) dei figli di un contenitore, le righe
   di chip scritte con la forma base (htmlPrima) con quelle complete (htmlDopo).
   inizio è il primo elemento da cui le righe possono cominciare (o null: in fondo). */
function sostituisciRighe(contenitore, inizio, htmlPrima, htmlDopo) {
  if (htmlPrima === htmlDopo) return;
  const righePrima = (htmlPrima.match(/<div class="itin-chip-riga">/g) || []).length;
  let punto = inizio;
  for (let n = 0; n < righePrima && punto; n++) {
    const succ = punto.nextElementSibling;
    punto.remove();
    punto = succ;
  }
  if (punto) punto.insertAdjacentHTML("beforebegin", htmlDopo);
  else contenitore.insertAdjacentHTML("beforeend", htmlDopo);
}

const ESCAPE_MESI_ABBR = ["GEN","FEB","MAR","APR","MAG","GIU","LUG","AGO","SET","OTT","NOV","DIC"];
const ESCAPE_ETICHETTA_STATO = { aperto: "APERTA OGGI", chiuso: "CHIUSA OGGI", gozzo: "GOZZO IN MARE OGGI" };

/* Stato del solo bollino «… OGGI». finestra.chiusure (facoltativo) è un elenco di
   intervalli {dal:"AAAA-MM-GG", al:"AAAA-MM-GG"}, estremi compresi, in date locali.
   Se almeno un intervallo valido tocca l'anno di oggi: dentro un intervallo
   "chiuso", fuori "aperto". Altrimenti vale il mese di finestra.mesi.
   Caselle dei mesi e legenda non cambiano. */
function statoOggiEscape(finestra, oggi) {
  const giorno = function (s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === "string" ? s : "");
    return m ? { anno: Number(m[1]), n: Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]) } : null;
  };
  const anno = oggi.getFullYear();
  const nOggi = anno * 10000 + (oggi.getMonth() + 1) * 100 + oggi.getDate();
  const valide = (Array.isArray(finestra.chiusure) ? finestra.chiusure : []).map(function (c) {
    const dal = giorno(c && c.dal), al = giorno(c && c.al);
    return dal && al && dal.n <= al.n ? { dal: dal, al: al } : null;
  }).filter(Boolean);
  const nellAnno = valide.filter(function (c) { return c.dal.anno <= anno && anno <= c.al.anno; });
  if (nellAnno.length) {
    return nellAnno.some(function (c) { return c.dal.n <= nOggi && nOggi <= c.al.n; }) ? "chiuso" : "aperto";
  }
  return finestra.mesi[oggi.getMonth()];
}

function costruisciEscape() {
  const params = new URLSearchParams(window.location.search);
  const chiave = params.get("e") || "";
  const es = (T42.escape && T42.escape[chiave]) ? T42.escape[chiave] : null;

  if (!es) {
    const corpo = document.getElementById("storia-corpo");
    if (corpo) corpo.innerHTML = '<div class="vuoto">Escape non trovato.</div>';
    costruisciPie(T42.sito);
    return;
  }

  document.title = es.titolo + " · " + T42.sito.nome;

  /* ---- intestazione ---- */
  const intest = document.getElementById("escape-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html">Riprendi il viaggio</a>' +
      '<div class="occhiello anima d1">' + esc(es.occhiello || "") + '</div>' +
      '<h1 class="anima d2">' + esc(es.titolo) + '</h1>' +
      (es.sottotitolo ? '<p class="storia-sub anima d3">' + escV(es.sottotitolo) + '</p>' : '');
  }

  /* ---- copertina ---- */
  const cop = document.getElementById("escape-copertina");
  if (cop) {
    if (es.copertina) {
      cop.innerHTML = '<img class="attiva"' +
        ' src="' + esc(cld(es.copertina, 800)) + '"' +
        ' srcset="' + esc(cldSrcset(es.copertina, [480, 800, 1200, 1600])) + '"' +
        ' sizes="(max-width: 760px) 100vw, 704px" decoding="async"' +
        /* ritaglioCopertinaX (facoltativo): punto di ritaglio orizzontale in
           percentuale, 0 = bordo sinistro, 100 = destro; senza, il centro */
        (typeof es.ritaglioCopertinaX === "number" && es.ritaglioCopertinaX >= 0 && es.ritaglioCopertinaX <= 100
          ? ' style="object-position:' + es.ritaglioCopertinaX + '% 50%"' : '') +
        ' fetchpriority="high" alt="' + esc(es.titolo) + '">';
    }
    else cop.style.display = "none";
  }

  /* ---- intro ---- */
  const intro = document.getElementById("escape-intro");
  if (intro) intro.innerHTML = es.intro ? '<p class="rp">' + escV(es.intro) + '</p>' : '';

  /* ---- la finestra: calendario stagionale + badge del giorno ---- */
  const fin = document.getElementById("escape-finestra");
  if (fin && es.finestra && es.finestra.mesi && es.finestra.mesi.length === 12) {
    const oggi = new Date();
    const meseIdx = oggi.getMonth();
    const statoOggi = statoOggiEscape(es.finestra, oggi);
    const etichettaOggi = ESCAPE_ETICHETTA_STATO[statoOggi] || (statoOggi.toUpperCase() + " OGGI");
    fin.innerHTML =
      '<div class="escape-finestra-intestazione">' +
        '<div class="escape-label">LA FINESTRA</div>' +
        '<div class="escape-oggi" id="escape-oggi">' + esc(etichettaOggi + " · " + oggi.getDate() + " " + ESCAPE_MESI_ABBR[meseIdx]) + '</div>' +
      '</div>' +
      '<div class="escape-mesi">' +
        es.finestra.mesi.map(function (stato, i) {
          return '<div class="escape-mese stato-' + esc(stato) + (i === meseIdx ? ' oggi' : '') + '" data-mese="' + i + '">' + ESCAPE_MESI_ABBR[i] + '</div>';
        }).join("") +
      '</div>' +
      '<div class="escape-legenda">' +
        (es.finestra.legenda || []).map(function (l) {
          return '<span class="escape-legenda-voce"><span class="escape-pallino stato-' + esc(l.stato) + '"></span>' + esc(l.label) + '</span>';
        }).join("") +
      '</div>';
  } else if (fin) {
    fin.style.display = "none";
  }

  /* ---- perché ci si va ---- */
  const perche = document.getElementById("escape-perche");
  if (perche && es.percheCiSiVa) {
    perche.innerHTML = '<h2 class="storia-h2">Perché ci si va</h2>' +
      es.percheCiSiVa.map(function (p) { return '<p class="rp">' + escV(p) + '</p>'; }).join("");
  }

  /* ---- video (facoltativo): prima del tocco solo il poster da Cloudinary,
     nessuna richiesta a Vimeo; al tocco il lettore Vimeo con dnt=1. Il
     contenitore nasce qui, così gli Escape senza video restano identici ---- */
  const vid = es.video;
  if (perche && vid && /^\d+$/.test(vid.vimeo || "") && /^https:\/\//.test(vid.poster || "")) {
    const titoloVideo = vid.titolo || es.titolo;
    const box = document.createElement("div");
    box.className = "escape-video";
    box.id = "escape-video";
    box.innerHTML = htmlAvvioVimeo(vid.poster);
    perche.insertAdjacentElement("afterend", box);
    attivaLettoreVimeo(box, vid.vimeo, vid.hash, titoloVideo);
  }

  /* ---- la base: uno o più contatti/alloggi di riferimento ---- */
  const base = document.getElementById("escape-base");
  if (base && es.base && es.base.length) {
    base.innerHTML = '<h2 class="storia-h2">La base</h2>' +
      es.base.map(function (b) {
        let azioni = '<a class="btn btn--pieno" href="tel:' + esc(b.tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
        if (b.mappaIndirizzo) {
          /* con lat e lng numerici il link usa le coordinate, con l'indirizzo come etichetta */
          const coord = typeof b.lat === "number" && typeof b.lng === "number";
          const hrefMappa = (typeof urlMappa === "function") ? (coord ? urlMappa(b.mappaIndirizzo, b.lat, b.lng, b.mappaIndirizzo) : urlMappa(b.mappaIndirizzo)) : "#";
          azioni += '<a class="btn" href="' + hrefMappa + '" target="_blank" rel="noopener">Apri la mappa</a>';
        }
        if (b.sitoWeb) azioni += '<a class="btn" href="' + esc(b.sitoWeb) + '" target="_blank" rel="noopener">Sito web</a>';
        if (b.prenotaWhatsapp) azioni += '<a class="btn" href="https://wa.me/' + esc(b.prenotaWhatsapp) + '" target="_blank" rel="noopener">Prenota il tavolo</a>';
        return '<div class="storia-contatti-box">' +
          '<div class="scc-nome">' + esc(b.nome) + '</div>' +
          '<div class="scc-luogo">' + esc(b.luogo) + '</div>' +
          (b.dettaglio ? '<div class="scc-dettaglio">' + esc(b.dettaglio) + '</div>' : '') +
          (b.testo ? '<p class="scc-testo">' + escV(b.testo) + '</p>' : '') +
          '<div class="azioni" style="justify-content:center;">' + azioni + '</div>' +
          (b.nota ? '<p class="scc-nota">' + escV(b.nota) + '</p>' : '') +
          (b.testoExtra ? '<p class="scc-testo">' + escV(b.testoExtra) + '</p>' : '') +
        '</div>';
      }).join("");
  }

  /* ---- le giornate ---- */
  /* i ristoranti citati vengono da guida.js, che arriva nel secondo tempo:
     qui si disegnano con ciò che c'è già (di norma nulla) */
  const guidaIniziale = window.GUIDA || null;
  const giornateEl = document.getElementById("escape-giornate");
  if (giornateEl && es.giornate && es.giornate.length) {
    const titoloSezione = "Le giornate";
    giornateEl.innerHTML = '<h2 class="storia-h2">' + esc(titoloSezione) + '</h2>' +
      es.giornate.map(function (g) {
        let html = '<h3 class="escape-sottotitolo">' + esc(g.titolo) + '<span class="escape-giorno">' + esc(g.giorno) + '</span></h3>';
        html += (g.paragrafi || []).map(function (p) { return '<p class="rp">' + escV(p) + '</p>'; }).join("");
        if (g.note && g.note.length) {
          html += g.note.map(function (n) { return '<p class="rp"><em>' + escV(n) + '</em></p>'; }).join("");
        }
        /* link (facoltativo): { testo, url }, sotto paragrafi e note; prima
           della riga dei ristoranti, che il secondo tempo cerca da qui in giù */
        if (g.link && g.link.testo && /^https:\/\//.test(g.link.url || "")) {
          html += '<div class="itin-tac-link escape-link-giornata"><a class="itin-link-storia" href="' + esc(g.link.url) + '" target="_blank" rel="noopener">' + esc(g.link.testo) + '</a></div>';
        }
        /* foto (facoltative): [{ url, alt, credito?, creditoUrl? }], sotto
           paragrafi, note e link; prima della riga dei ristoranti, che il
           secondo tempo inserisce dopo. Il credito è una didascalia piccola
           (stile itin-credito), con link solo se creditoUrl comincia con
           https://; le foto senza credito restano come prima */
        const foto = (g.foto || []).filter(function (f) { return f && /^https:\/\//.test(f.url || ""); });
        if (foto.length) {
          html += '<div class="escape-foto-giornata">' + foto.map(function (f) {
            const conCredito = typeof f.credito === "string" && f.credito.trim() !== "";
            const credito = !conCredito ? "" : '<figcaption class="itin-credito">' +
              (typeof f.creditoUrl === "string" && f.creditoUrl.indexOf("https://") === 0
                ? '<a href="' + esc(f.creditoUrl) + '" target="_blank" rel="noopener">' + esc(f.credito) + '</a>'
                : esc(f.credito)) + '</figcaption>';
            return '<figure' + (conCredito ? ' class="con-credito"' : '') + '><img src="' + esc(cld(f.url, 800)) + '" srcset="' + esc(cldSrcset(f.url, [480, 800, 1200])) + '"' +
              ' sizes="(max-width: 520px) 100vw, (max-width: 760px) 50vw, 352px" loading="lazy" decoding="async" alt="' + esc(f.alt || es.titolo) + '">' + credito + '</figure>';
          }).join("") + '</div>';
        }
        html += htmlRigaRistoranti(g.ristoranti, guidaIniziale);
        if (g.bivio && g.bivio.length) {
          html += '<div class="escape-bivio-gruppo">' + g.bivio.map(function (bv) {
            return '<div class="escape-bivio">' +
              '<div class="escape-bivio-titolo">' + esc(bv.titolo) + '</div>' +
              '<span class="escape-bivio-periodo">' + esc(bv.periodo) + '</span>' +
              '<p class="escape-bivio-testo">' + escV(bv.testo) + '</p>' +
              '<div class="escape-bivio-prezzo">' + esc(bv.prezzo) + '</div>' +
            '</div>';
          }).join("") + '</div>';
          if (g.notaFinale) html += '<p class="escape-nota-piccola">' + escV(g.notaFinale) + '</p>';
        }
        return html;
      }).join("");
  }

  /* ---- esperienze prenotabili ---- */
  const esperienzeEl = document.getElementById("escape-esperienze");
  if (esperienzeEl && es.esperienze && es.esperienze.length) {
    esperienzeEl.innerHTML = '<div class="escape-label" style="margin-top:40px;">ESPERIENZE PRENOTABILI</div>' +
      es.esperienze.map(function (e) {
        const daConfermare = e.prezzo === "da confermare";
        return '<div class="escape-esperienza">' +
          '<div class="escape-esp-titolo">' + esc(e.titolo) + '</div>' +
          '<div class="escape-esp-dettaglio">' + esc(e.dettaglio) + '</div>' +
          '<div class="escape-esp-prezzo' + (daConfermare ? ' da-confermare' : '') + '">' + esc(e.prezzo) + '</div>' +
        '</div>';
      }).join("");
  }

  /* ---- prima di partire ---- */
  const primaEl = document.getElementById("escape-prima-di-partire");
  if (primaEl && es.primaDiPartire && es.primaDiPartire.length) {
    primaEl.innerHTML = '<h2 class="storia-h2">Prima di partire</h2>' +
      es.primaDiPartire.map(function (r) {
        return '<div class="escape-info-riga">' +
          '<div class="escape-info-etichetta">' + esc(r.etichetta) + '</div>' +
          '<div class="escape-info-testo">' + escV(r.testo) + '</div>' +
        '</div>';
      }).join("") +
      (es.notaVerifica ? '<p class="escape-nota-piccola">' + escV(es.notaVerifica) + '</p>' : '');
  }

  costruisciPie(T42.sito);

  /* ---- secondo tempo: i ristoranti delle giornate ---- */
  const serveGuida = !!(giornateEl && es.giornate && es.giornate.some(function (g) { return g.ristoranti && g.ristoranti.length; }));
  avviaSecondoTempo(serveGuida && !guidaIniziale ? ["guida.js"] : [], cop ? cop.querySelector("img") : null, function () {
    if (!serveGuida || !window.GUIDA) return;
    /* ogni giornata comincia con il suo h3; la riga dei ristoranti sta dopo
       paragrafi e note, prima dell'eventuale bivio */
    const titoli = giornateEl.querySelectorAll(":scope > h3.escape-sottotitolo");
    es.giornate.forEach(function (g, k) {
      const titolo = titoli[k];
      if (!titolo) return;
      const prossimo = titoli[k + 1] || null;
      let inizio = titolo.nextElementSibling;
      while (inizio && inizio !== prossimo && !inizio.matches(".itin-chip-riga, .escape-bivio-gruppo")) inizio = inizio.nextElementSibling;
      sostituisciRighe(giornateEl, inizio, htmlRigaRistoranti(g.ristoranti, guidaIniziale), htmlRigaRistoranti(g.ristoranti, window.GUIDA));
    });
  });
}

/* ----------- COSTRUZIONE DELLA PAGINA ITINERARIO ----------- */
function costruisciItinerario() {
  const params = new URLSearchParams(window.location.search);
  const chiave = params.get("i") || "";
  const it = (T42.itinerari && T42.itinerari[chiave]) ? T42.itinerari[chiave] : null;

  if (!it) {
    const corpo = document.getElementById("itinerario-corpo");
    if (corpo) corpo.innerHTML = '<div class="vuoto">Itinerario non trovato.</div>';
    costruisciPie(T42.sito);
    return;
  }

  document.title = it.titolo + " · " + T42.sito.nome;

  /* ---- intestazione ---- */
  const intest = document.getElementById("itinerario-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html" aria-label="Home">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg>' +
      '</a>' +
      '<div class="occhiello anima d1">' + esc(it.occhiello || "Un itinerario per due") + '</div>' +
      '<h1 class="anima d2">' + esc(it.titolo) + '</h1>' +
      (it.sottotitolo ? '<p class="storia-sub anima d3">' + escV(it.sottotitolo) + '</p>' : '') +
      (it.tappe && it.tappe.length ? '<p class="itin-tappe anima d3">' + it.tappe.map(esc).join(' <span class="pie-sep">·</span> ') + '</p>' : '');

    const navVoci = [];
    if (it.percorso) navVoci.push({ href: "#itinerario-percorso", testo: "Il percorso" });
    if (it.giorni && it.giorni.length) navVoci.push({ href: "#itinerario-giorni", testo: "I giorni" });
    if (it.taccuino && it.taccuino.dormire && it.taccuino.dormire.length) navVoci.push({ href: "#itinerario-dormire", testo: "Dove dormire" });
    if (it.taccuino && it.taccuino.tavola) navVoci.push({ href: "#itinerario-tavola", testo: "Dove sedersi a tavola" });
    if (it.taccuino && it.taccuino.approfondimenti && it.taccuino.approfondimenti.length) navVoci.push({ href: "#itinerario-approfondimenti", testo: "Approfondimenti" });
    if (it.primaDiChiudere && it.primaDiChiudere.length) navVoci.push({ href: "#itinerario-prima-di-chiudere", testo: "Prima di chiudere" });
    if (navVoci.length) {
      intest.innerHTML += '<nav class="itin-jump anima d4">' + navVoci.map(function (v) {
        return '<a href="' + v.href + '">' + esc(v.testo) + '</a>';
      }).join('') + '</nav>';
    }
  }

  /* ---- copertina e video (stesso schema di storia) ---- */
  const cop = document.getElementById("itinerario-copertina");
  if (cop) {
    const creditoVecchio = document.getElementById("itinerario-copertina-credito");
    if (creditoVecchio) creditoVecchio.remove();
    if (it.copertina) {
      cop.className = "storia-copertina";
      cop.innerHTML = '<img class="attiva"' +
        ' src="' + esc(cld(it.copertina, 800)) + '"' +
        ' srcset="' + esc(cldSrcset(it.copertina, [480, 800, 1200, 1600])) + '"' +
        ' sizes="(max-width: 760px) 100vw, 704px" decoding="async"' +
        ' fetchpriority="high" alt="' + esc(it.titolo) + '">';
      if (it.copertinaCredito && it.copertinaCredito.trim() !== "") {
        const testoCredito = (it.copertinaCreditoUrl && it.copertinaCreditoUrl.indexOf("https://") === 0)
          ? '<a href="' + esc(it.copertinaCreditoUrl) + '" target="_blank" rel="noopener">' + esc(it.copertinaCredito) + '</a>'
          : esc(it.copertinaCredito);
        const credito = document.createElement("p");
        credito.id = "itinerario-copertina-credito";
        credito.className = "itin-credito";
        credito.innerHTML = testoCredito;
        cop.insertAdjacentElement("afterend", credito);
      }
    }
    else cop.style.display = "none";
  }
  /* video opzionale: Vimeo ("id" o "id/hash") con un poster (videoPoster o la
     copertina) nel lettore al tocco dei racconti; altrimenti il link di sempre */
  const vid = document.getElementById("itinerario-video");
  const vimeoItin = typeof it.vimeo === "string" ? it.vimeo.match(/^(\d+)(?:\/([0-9a-f]+))?$/i) : null;
  const posterItin = it.videoPoster || it.copertina;
  if (vid && vimeoItin && typeof posterItin === "string" && posterItin) {
    vid.innerHTML = '<div class="escape-video storia-video-lettore">' + htmlAvvioVimeo(posterItin) + '</div>';
    attivaLettoreVimeo(vid.firstChild, vimeoItin[1], vimeoItin[2], it.videoTitolo || it.titolo);
  } else if (vid) {
    if (it.video || it.vimeo) {
      const videoUrl = it.vimeo ? 'https://vimeo.com/' + esc(it.vimeo) : 'https://youtu.be/' + esc(it.video);
      vid.innerHTML = '<div class="storia-video-link"><a class="btn btn--storia" href="' + videoUrl + '" target="_blank" rel="noopener">Guarda il video →</a></div>';
    } else { vid.style.display = "none"; }
  }

  /* ---- apertura: epigrafe opzionale + paragrafi introduttivi ---- */
  const corpo = document.getElementById("itinerario-corpo");
  if (corpo) {
    let html = "";
    if (it.epigrafe && it.epigrafe.testo) {
      html += '<blockquote class="epigrafe">' +
        '<p class="epigrafe-testo">' + esc(it.epigrafe.testo) + '</p>' +
        (it.epigrafe.fonte ? '<p class="epigrafe-fonte">' + esc(it.epigrafe.fonte) + '</p>' : '') +
        '</blockquote>';
    }
    html += (it.apertura || []).map(function (p, i) {
      return '<p class="rp' + (i === 0 ? ' rp-prima' : '') + '">' + escV(p) + '</p>';
    }).join("");
    /* le storie stanno in storie.js, che itinerario.html non carica: che il
       racconto esista lo verifica controlla-dati */
    if (it.raccontoCollegato) {
      html += '<p class="itin-rimando"><a href="storia.html?s=' + encodeURIComponent(it.raccontoCollegato) + '">Leggi anche il racconto di viaggio →</a></p>';
    }
    corpo.innerHTML = html;
  }

  /* ---- il percorso: righe sintetiche, una per giorno ---- */
  const perc = document.getElementById("itinerario-percorso");
  if (perc && it.percorso) {
    perc.innerHTML =
      '<h2 class="storia-h2">Il percorso</h2>' +
      (it.percorso.intro ? '<p class="rp">' + escV(it.percorso.intro) + '</p>' : '') +
      '<div class="itin-percorso-lista">' +
      (it.percorso.giorni || []).map(function (g) {
        return '<div class="itin-percorso-riga">' +
          '<div class="itin-percorso-tappa">' +
            '<span class="itin-percorso-giorno">' + esc(g.giorno) + '</span>' +
            '<span class="itin-percorso-titolo">' + esc(g.titolo) + (g.km ? ", " + esc(g.km) : "") + '</span>' +
          '</div>' +
          '<div class="itin-percorso-testo">' + esc(g.testo) + '</div>' +
        '</div>';
      }).join("") +
      '</div>';
  }

  /* ---- i giorni, in sequenza ---- */
  /* ristoranti e alberghi citati vengono da guida.js e hotel.js, che arrivano
     nel secondo tempo: qui si disegna con ciò che c'è già (di norma nulla) */
  const guidaIniziale = window.GUIDA || null;
  const hotelIniziale = window.HOTEL || null;
  const giorniEl = document.getElementById("itinerario-giorni");
  if (giorniEl) {
    giorniEl.innerHTML = '<h2 class="storia-h2">I giorni</h2>' + (it.giorni || []).map(function (g) {
      let html = '<div class="itin-giorno">';
      html += '<div class="itin-giorno-label">' + esc(g.label) + '</div>';
      html += '<h3 class="itin-giorno-titolo">' + esc(g.titolo) + '</h3>';
      html += (g.paragrafi || []).map(function (p) { return '<p class="rp">' + escV(p) + '</p>'; }).join("");
      if (g.note && g.note.length) {
        html += g.note.map(function (n) { return '<p class="itin-nota">' + escV(n) + '</p>'; }).join("");
      }
      html += htmlChipDatiGiorno(g, guidaIniziale, hotelIniziale);
      if (g.produttori && g.produttori.length) {
        html += '<div class="itin-chip-riga">' + g.produttori.map(function (p) {
          return '<a class="chip-ristorante" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.nome) + '</a>';
        }).join("") + '</div>';
      }
      if (g.tragitti && g.tragitti.length) {
        const isCoord = function (s) { return /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(s); };
        html += '<div class="itin-tragitti">' + g.tragitti.map(function (t) {
          const daVal = t.daMappa || t.da, aVal = t.aMappa || t.a;
          const daQual = isCoord(daVal) ? "" : encodeURIComponent(", " + (it.areaGeografica || ""));
          const aQual = isCoord(aVal) ? "" : encodeURIComponent(", " + (it.areaGeografica || ""));
          const da = encodeURIComponent(daVal), a = encodeURIComponent(aVal);
          const apple = "https://maps.apple.com/?saddr=" + da + daQual + "&daddr=" + a + aQual;
          const google = "https://www.google.com/maps/dir/" + da + daQual + "/" + a + aQual;
          return '<div class="itin-tragitto">' +
            '<span class="itin-tragitto-tratta">' + esc(t.da) + ' → ' + esc(t.a) + '</span>' +
            '<a class="itin-link-storia" href="' + apple + '" target="_blank" rel="noopener">📍 Apple Maps</a> ' +
            '<a class="itin-link-storia" href="' + google + '" target="_blank" rel="noopener">📍 Google Maps</a>' +
          '</div>';
        }).join("") + '</div>';
      }
      html += '</div>';
      return html;
    }).join("");
  }

  /* ---- taccuino: dove dormire ---- */
  const dormire = document.getElementById("itinerario-dormire");
  if (dormire && it.taccuino && it.taccuino.dormire) {
    dormire.innerHTML = '<h2 class="storia-h2">Il taccuino · dove dormire</h2>' +
      it.taccuino.dormire.map(function (zona) {
        return '<div class="itin-zona-titolo">' + esc(zona.zona) + ' - ' + esc(zona.notti) + '</div>' +
          (zona.strutture || []).map(function (s) { return htmlVoceDormire(s, hotelIniziale); }).join("");
      }).join("");
  }

  /* ---- taccuino: dove sedersi a tavola (per nome, da GUIDA) ---- */
  const tavola = document.getElementById("itinerario-tavola");
  if (tavola && it.taccuino && it.taccuino.tavola) {
    tavola.innerHTML = '<h2 class="storia-h2">Dove sedersi a tavola</h2>' +
      (it.taccuino.tavola.intro ? '<p class="rp">' + escV(it.taccuino.tavola.intro) + '</p>' : '') +
      (it.taccuino.tavola.voci || []).map(function (v) { return htmlVoceTavola(v, guidaIniziale); }).join("");
  }

  /* ---- approfondimenti tematici ---- */
  const approf = document.getElementById("itinerario-approfondimenti");
  if (approf && it.taccuino && it.taccuino.approfondimenti) {
    approf.innerHTML = it.taccuino.approfondimenti.map(function (a) {
      return '<h3 class="itin-giorno-titolo">' + esc(a.titolo) + '</h3><p class="rp">' + escV(a.testo) + '</p>';
    }).join("");
  }

  /* ---- a tavola: cosa cambia ---- */
  const aTavola = document.getElementById("itinerario-a-tavola");
  if (aTavola && it.taccuino && it.taccuino.aTavola) {
    aTavola.innerHTML = '<h2 class="storia-h2">A tavola</h2>' +
      '<h3 class="itin-giorno-titolo">' + esc(it.taccuino.aTavola.titolo) + '</h3>' +
      '<p class="rp">' + escV(it.taccuino.aTavola.testo) + '</p>';
  }

  /* ---- prima di chiudere: cose da sapere ---- */
  const chiudere = document.getElementById("itinerario-prima-di-chiudere");
  if (chiudere && it.primaDiChiudere) {
    chiudere.innerHTML = '<h2 class="storia-h2">Prima di chiudere</h2>' +
      '<div class="itin-percorso-lista">' +
      it.primaDiChiudere.map(function (r) {
        return '<div class="itin-percorso-riga">' +
          '<div class="itin-percorso-tappa">' +
            '<span class="itin-percorso-giorno">' + esc(r.titolo) + '</span>' +
            '<span class="itin-percorso-titolo">' + esc(r.sotto) + '</span>' +
          '</div>' +
          '<div class="itin-percorso-testo">' + esc(r.testo) + '</div>' +
          (r.links && r.links.length ? '<div class="itin-tac-link">' + r.links.map(function (l) {
            return '<a class="itin-link-storia" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
          }).join(' ') + '</div>' : '') +
        '</div>';
      }).join("") +
      '</div>' +
      (it.numeriUtili && it.numeriUtili.length
        ? '<div class="itin-zona-titolo">Numeri utili, in un colpo solo</div>' + it.numeriUtili.map(function (n) {
            if (typeof n === "string") return '<p class="rp">' + escV(n) + '</p>';
            const link = (n.url && n.url.indexOf("https://") === 0)
              ? ' <a class="itin-link-storia" href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.etichetta || "Sito web") + ' →</a>'
              : "";
            return '<p class="rp">' + escV(n.testo) + link + '</p>';
          }).join("")
        : "");
  }

  costruisciPie(T42.sito);

  /* ---- secondo tempo: ristoranti e alberghi citati ---- */
  const giorni = it.giorni || [];
  const vociDormire = (dormire && it.taccuino && it.taccuino.dormire)
    ? [].concat.apply([], it.taccuino.dormire.map(function (zona) { return zona.strutture || []; })) : [];
  const vociTavola = (tavola && it.taccuino && it.taccuino.tavola) ? (it.taccuino.tavola.voci || []) : [];
  const serveGuida = vociTavola.length > 0 || (!!giorniEl && giorni.some(function (g) { return g.ristoranti && g.ristoranti.length; }));
  const serveHotel = vociDormire.length > 0 || (!!giorniEl && giorni.some(function (g) {
    return (g.luoghi || []).some(function (l) { return typeof l === "string"; });
  }));
  const file = [];
  if (serveGuida && !guidaIniziale) file.push("guida.js");
  if (serveHotel && !hotelIniziale) file.push("hotel.js");
  avviaSecondoTempo(file, cop ? cop.querySelector("img") : null, function () {
    const guida = window.GUIDA || null;
    const hotel = window.HOTEL || null;
    /* nei giorni le righe di chip seguono paragrafi e note: cominciano dal
       primo .itin-chip-riga o .itin-tragitti (o in fondo al giorno) */
    if (giorniEl) {
      const giorniDom = giorniEl.querySelectorAll(":scope > .itin-giorno");
      giorni.forEach(function (g, k) {
        const el = giorniDom[k];
        if (!el) return;
        sostituisciRighe(el, el.querySelector(":scope > .itin-chip-riga, :scope > .itin-tragitti"),
          htmlChipDatiGiorno(g, guidaIniziale, hotelIniziale), htmlChipDatiGiorno(g, guida, hotel));
      });
    }
    /* nel taccuino ogni voce si riscrive intera (non contiene paragrafi animati) */
    function riscriviVoci(contenitore, voci, html, datiPrima, datiDopo) {
      const vociDom = contenitore.querySelectorAll(":scope > .itin-tac-voce");
      voci.forEach(function (v, k) {
        const prima = html(v, datiPrima), dopo = html(v, datiDopo);
        if (vociDom[k] && prima !== dopo) vociDom[k].outerHTML = dopo;
      });
    }
    if (vociDormire.length) riscriviVoci(dormire, vociDormire, htmlVoceDormire, hotelIniziale, hotel);
    if (vociTavola.length) riscriviVoci(tavola, vociTavola, htmlVoceTavola, guidaIniziale, guida);
  });
}

/* chip di un giorno che dipendono da GUIDA/HOTEL: ristoranti citati (per nome
   in guida) e luoghi citati (gli alberghi per nome in hotel, gli altri luoghi
   portano con sé la query di mappa). Con guida/hotel null: forma base. */
function htmlChipDatiGiorno(g, guida, hotel) {
  let html = htmlRigaRistoranti(g.ristoranti, guida);
  if (g.luoghi && g.luoghi.length) {
    const chipLuoghi = g.luoghi.map(function (l) {
      if (typeof l === "string") {
        const h = (hotel || []).find(function (x) { return x.nome === l; });
        return h ? '<a class="chip-ristorante" href="' + esc(urlMappa(h.mappa, h.lat, h.lng, etichettaHotel(h))) + '" target="_blank" rel="noopener">📍 ' + esc(h.nome) + ' · ' + esc(h.luogo) + '</a>' : "";
      }
      if (l && l.nome && l.mappa) {
        return '<a class="chip-ristorante" href="' + esc(urlMappa((typeof l.lat === "number" && typeof l.lng === "number") ? l.nome : l.mappa, l.lat, l.lng)) + '" target="_blank" rel="noopener">📍 ' + esc(l.nome) + (l.luogo ? ' · ' + esc(l.luogo) : '') + '</a>';
      }
      return "";
    }).filter(Boolean);
    if (chipLuoghi.length) html += '<div class="itin-chip-riga">' + chipLuoghi.join("") + '</div>';
  }
  return html;
}

/* voce del taccuino «dove dormire»: il link al sito viene da hotel */
function htmlVoceDormire(s, hotel) {
  const hotelDati = hotel ? hotel.find(function (h) { return h.nome === s.nome; }) : null;
  const linkWeb = (hotelDati && hotelDati.web) ? '<div class="itin-tac-link"><a class="itin-link-storia" href="' + esc(hotelDati.web) + '" target="_blank" rel="noopener">Sito web →</a></div>' : '';
  return '<div class="itin-tac-voce">' +
    '<div class="itin-tac-nome">' + esc(s.nome) + '</div>' +
    (s.contatto ? '<div class="itin-tac-contatto">' + esc(s.contatto) + '</div>' : '') +
    '<div class="itin-tac-testo">' + esc(s.testo) + '</div>' +
    linkWeb +
  '</div>';
}

/* voce del taccuino «dove sedersi a tavola»: luogo, telefono, note e sito vengono da guida */
function htmlVoceTavola(voce, guida) {
  const r = guida ? guida.find(function (x) { return x.nome === voce.nome; }) : null;
  const v = { nome: voce.nome, storia: voce.storia || null, dati: r };
  const contatto = v.dati ? (v.dati.luogo + (v.dati.telefono ? ' · tel. ' + v.dati.telefono : '')) : '';
  const linkStoria = v.storia ? '<a class="itin-link-storia" href="storia.html?s=' + encodeURIComponent(v.storia) + '">La storia completa →</a>' : '';
  const linkWeb = (v.dati && v.dati.web) ? '<a class="itin-link-storia" href="' + esc(v.dati.web) + '" target="_blank" rel="noopener">Sito web →</a>' : '';
  return '<div class="itin-tac-voce">' +
    '<div class="itin-tac-nome">' + esc(v.nome) + '</div>' +
    (contatto ? '<div class="itin-tac-contatto">' + esc(contatto) + '</div>' : '') +
    (v.dati && v.dati.note ? '<div class="itin-tac-testo">' + esc(v.dati.note) + '</div>' : '') +
    ((linkStoria || linkWeb) ? '<div class="itin-tac-link">' + linkStoria + ' ' + linkWeb + '</div>' : '') +
  '</div>';
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* RICERCA-INIZIO: normalizzazione, alias di localita e indice cercabile condivisi
   da guida.html e hotel.html. Blocco qui (non in un file separato) perche e solo
   logica di ricerca usata da due funzioni di questo stesso file, senza bisogno di
   un nuovo <script src> nelle pagine.
   Per aggiungere un gruppo di alias (stessa localita, grafie diverse): aggiungi un
   array di forme gia normalizzate (minuscole, senza accenti/punteggiatura, come le
   restituisce normalizza()) a ALIAS_LOCALITA. */
function normalizza(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[-–'’‘`´]/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ALIAS_LOCALITA = [
  ["zurigo", "zurich"],
  ["basilea", "basel"],
  ["vienna", "wien"],
  ["parigi", "paris"],
  ["londra", "london"],
  ["geneva", "geneve", "ginevra"],
  ["sankt moritz", "st moritz", "san moritz"],
  ["canea", "chania"],
  ["berlino", "berlin"],
  ["monaco di baviera", "munchen", "munich"],
  ["francoforte", "frankfurt"],
  ["amburgo", "hamburg"],
  ["lisbona", "lisbon", "lisboa"],
  ["pechino", "beijing"],
  ["tokio", "tokyo"],
  ["anversa", "antwerpen", "antwerp"],
  ["atene", "athens", "athina"],
  ["marrakech", "marrakesh"],
  ["ostenda", "oostende"],
  ["san pietroburgo", "st petersburg", "saint petersburg"],
  ["lussemburgo", "luxembourg"],
  ["salisburgo", "salzburg"],
  ["bruxelles", "brussels", "brussel"],
  ["san sebastian", "donostia"],
  ["sciangai", "shanghai"],
  ["lucerna", "luzern"],
  ["berna", "bern"],
  ["losanna", "lausanne"],
  ["olanda", "paesi bassi", "nederland", "netherlands"],
  ["germania", "deutschland", "germany"],
  ["giappone", "japan"],
  ["cina", "china"],
  ["tailandia", "thailand", "thailandia"],
  ["grecia", "greece"],
  ["spagna", "spain"],
  ["francia", "france"],
  ["stati uniti", "america"],
  ["inghilterra", "regno unito", "gran bretagna"],
  ["scozia", "regno unito", "gran bretagna"]
];

/* vero solo se "forma" (una o piu' parole) compare in "testoNormalizzato" come
   sequenza di parole INTERE (non come sottostringa: "cecina" non deve contare
   per "cina", "franciacorta" non deve contare per "francia") */
function contieneParolaIntera(testoNormalizzato, forma) {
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

function aliasLocalita(localitaNormalizzata) {
  let extra = "";
  ALIAS_LOCALITA.forEach(function (gruppo) {
    const trovato = gruppo.some(function (forma) { return contieneParolaIntera(localitaNormalizzata, forma); });
    if (trovato) extra += " " + gruppo.join(" ");
  });
  return extra;
}

/* indice cercabile per record: nome + citta + luogo (senza la sigla tra parentesi,
   es. "Lugano (TI)" -> "Lugano": altrimenti query di due lettere come "ti"/"gb"
   troverebbero record solo per la sigla) + regione (mai indirizzo, sigle di
   provincia o note) + alias di localita; costruito al primo accesso per record
   (non al caricamento della pagina: costruisciGuida/costruisciHotel non lo toccano) */
const _indiceCercabile = new WeakMap();
function testoCercabile(r) {
  let voci = _indiceCercabile.get(r);
  if (voci) return voci;
  const luogoSenzaSigla = (r.luogo || "").replace(/\s*\([^)]*\)\s*/g, " ");
  // anche regione innesca gli alias (serve per i gruppi-paese, es. "giappone"/"japan":
  // il paese sta solo nel campo regione, mai in citta/luogo)
  const localita = normalizza([r.citta, luogoSenzaSigla, r.regione].filter(Boolean).join(" "));
  const base = normalizza([r.nome, r.citta, luogoSenzaSigla, r.regione].filter(Boolean).join(" "));
  const spaziata = (base + aliasLocalita(localita)).replace(/\s+/g, " ").trim();
  voci = { spaziata: spaziata, compatta: spaziata.replace(/ /g, "") };
  _indiceCercabile.set(r, voci);
  return voci;
}
function testoCombacia(r, q) {
  if (!q) return true;
  const voci = testoCercabile(r);
  if (voci.spaziata.indexOf(q) !== -1) return true;
  const compattaQ = q.replace(/ /g, "");
  return compattaQ !== "" && voci.compatta.indexOf(compattaQ) !== -1;
}

/* stato dei filtri nell'indirizzo (guida.html/hotel.html): scrive q/regione/
   provincia/simbolo con history.replaceState (mai pushState, altrimenti il
   tasto Indietro si riempie di voci), ritardato di ~300ms e dentro try/catch
   (Safari iOS lancia SecurityError dopo troppe chiamate ravvicinate). I valori
   vuoti non compaiono; se nessun filtro e' attivo l'indirizzo torna pulito,
   senza "?"; l'eventuale #hash e' preservato. */
function scriviIndirizzo(parametri) {
  try {
    const usp = new URLSearchParams();
    Object.keys(parametri).forEach(function (k) {
      if (parametri[k]) usp.set(k, parametri[k]);
    });
    const query = usp.toString();
    const nuovo = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
    window.history.replaceState(null, "", nuovo);
  } catch (e) {}
}
function creaScrittoreUrlRitardato(leggiParametri) {
  let timerId = null;
  return function () {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(function () { scriviIndirizzo(leggiParametri()); }, 300);
  };
}
/* RICERCA-FINE */

/* riquadri «nella stessa zona» di guida.html e hotel.html: compaiono solo se
   tutte le schede in elenco hanno la stessa regione e la stessa prov (non
   vuota); senza filtri, con piu' zone o con zero risultati restano vuoti */
function zonaUnica(items) {
  if (!items.length || !items[0].prov) return false;
  const prov = items[0].prov, regione = items[0].regione;
  return items.every(function (r) { return r.prov === prov && r.regione === regione; });
}

/* «Dove dormire»: bottone nelle schede dei ristoranti verso hotel.html?citta=,
   solo se in hotel.js c'e' almeno un albergo della stessa citta'. Il confronto
   e' sulla citta' intera, senza badare a maiuscole, accenti, apostrofi
   tipografici e spazi doppi; mai su parti di parola. hotel.js non si carica
   apposta: dove manca (guida.html, concierge) il bottone si aggiunge alle
   schede gia' disegnate quando arriva (aggiungiDoveDormire). */
function chiaveCitta(c) {
  return String(c || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
}
let _cittaAlberghi = null, _cittaAlberghiDa = null;
function cittaConAlberghi() {
  const hotel = window.HOTEL;
  if (!hotel) return null;
  if (_cittaAlberghiDa !== hotel) {
    _cittaAlberghi = new Map();
    hotel.forEach(function (h) {
      const k = chiaveCitta(h.citta);
      if (k && !_cittaAlberghi.has(k)) _cittaAlberghi.set(k, h.citta);
    });
    _cittaAlberghiDa = hotel;
  }
  return _cittaAlberghi;
}
function btnDoveDormire(citta) {
  const mappa = cittaConAlberghi();
  if (!mappa || !citta) return "";
  const trovata = mappa.get(chiaveCitta(citta));
  return trovata ? '<a class="btn btn-dormire" href="hotel.html?citta=' + encodeURIComponent(trovata) + '">Dove dormire</a>' : "";
}
/* «Lasciati ispirare», fine settimana: classificazione del campo regione e
   localita' estraibili. Ogni valore di regione presente nei dati deve stare in
   uno dei tre elenchi (lo controlla test-filtri-url); un valore sconosciuto non
   e' considerato europeo e la localita' resta fuori. */
const REGIONI_ITALIA = ["Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna", "Friuli-Venezia Giulia",
  "Lazio", "Liguria", "Lombardia", "Marche", "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana",
  "Trentino-Alto Adige", "Umbria", "Valle d'Aosta", "Veneto"];
const PAESI_EUROPA = ["Austria", "Belgio", "Bulgaria", "Croazia", "Francia", "Germania", "Grecia", "Inghilterra",
  "Lussemburgo", "Monaco", "Paesi Bassi", "Portogallo", "Russia", "Scozia", "Spagna", "Svizzera"];
const PAESI_FUORI_EUROPA = ["Canada", "Cina", "Giappone", "Hong Kong", "Indonesia", "Marocco", "Perù", "Singapore",
  "Stati Uniti", "Tailandia"];
function regioneEuropea(regione) {
  return REGIONI_ITALIA.indexOf(regione) !== -1 || PAESI_EUROPA.indexOf(regione) !== -1;
}
/* localita' con almeno un ristorante e almeno un albergo nella stessa citta'
   (chiaveCitta), solo in Europa; servono GUIDA e HOTEL gia' caricati */
function localitaFineSettimana() {
  const alberghi = new Map();
  (window.HOTEL || []).forEach(function (h) {
    const k = chiaveCitta(h.citta);
    if (!k) return;
    if (!alberghi.has(k)) alberghi.set(k, []);
    alberghi.get(k).push(h);
  });
  const luoghi = new Map();
  (window.GUIDA || []).forEach(function (r) {
    const k = chiaveCitta(r.citta);
    if (!k || !alberghi.has(k)) return;
    if (!luoghi.has(k)) luoghi.set(k, { tipo: "luogo", chiave: "luogo:" + k, citta: alberghi.get(k)[0].citta, regione: r.regione, ristoranti: [], alberghi: alberghi.get(k) });
    luoghi.get(k).ristoranti.push(r);
  });
  return Array.from(luoghi.values()).filter(function (l) {
    return regioneEuropea(l.regione) && l.alberghi.every(function (h) { return regioneEuropea(h.regione); });
  });
}

/* attributo da mettere sull'<article> della scheda di un ristorante */
function attrCittaRistorante(r) {
  return r.citta ? ' data-citta-rist="' + esc(r.citta) + '"' : "";
}
/* aggiunge il bottone alle schede disegnate prima che hotel.js fosse pronto */
function aggiungiDoveDormire(contenitore) {
  if (!contenitore || !cittaConAlberghi()) return;
  contenitore.querySelectorAll("article[data-citta-rist]").forEach(function (a) {
    if (a.querySelector(".btn-dormire")) return;
    const btn = btnDoveDormire(a.getAttribute("data-citta-rist"));
    if (!btn) return;
    let azioni = a.querySelector(".rist-azioni");
    if (!azioni) {
      azioni = document.createElement("div");
      azioni.className = "azioni rist-azioni";
      (a.querySelector(".conc-card-testo") || a).appendChild(azioni);
    }
    azioni.insertAdjacentHTML("beforeend", btn);
  });
}

/* ----------- COSTRUZIONE DELLA PAGINA GUIDA (archivio ricercabile) ----------- */
function costruisciGuida() {
  document.title = "Guida ai ristoranti · " + T42.sito.nome;
  const dati = (window.GUIDA || []).slice();
  const regprov = window.GUIDA_REGPROV || {};

  const intest = document.getElementById("guida-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html" aria-label="Home">' + '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg>' + '</a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">Guida ai ristoranti</h1>' +
      '<p class="guida-sub anima d3">' + dati.length + ' indirizzi, ricercabili per nome, regione o provincia.</p>';
  }

  const regioni = Object.keys(regprov).sort(function (a, b) { return a.localeCompare(b, "it"); });

  const barra = document.getElementById("guida-ricerca");
  if (barra) {
    barra.innerHTML =
      '<div class="cerca-campo cerca-campo--largo">' +
        '<input type="search" id="cerca-nome" placeholder="Cerca un ristorante per nome…" aria-label="Cerca un ristorante per nome, città o regione" autocomplete="off"' +
        ' inputmode="search" autocapitalize="off" spellcheck="false" enterkeyhint="search">' +
      '</div>' +
      '<div class="cerca-campo">' +
        '<select id="cerca-regione" aria-label="Regione">' +
          '<option value="">Tutte le regioni</option>' +
          regioni.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join("") +
        '</select>' +
      '</div>' +
      '<div class="cerca-campo">' +
        '<select id="cerca-provincia" disabled aria-label="Provincia">' +
          '<option value="">Tutte le province</option>' +
        '</select>' +
      '</div>' +
      '<div class="cerca-campo">' +
        '<select id="cerca-simbolo-g" aria-label="Simbolo">' +
          '<option value="">Tutti i simboli</option>' +
          elencoSimboliRistorante()
            .filter(function (s) { return s.v !== ""; })
            .map(function (s) { return '<option value="' + esc(s.v) + '">' + esc(s.v) + ' ' + esc(s.t) + '</option>'; })
            .join("") +
        '</select>' +
      '</div>';
  }

  const conteggio = document.getElementById("guida-conteggio");
  const lista = document.getElementById("guida-lista");

  /* legenda simboli */
  const legenda = document.getElementById("guida-legenda");
  if (legenda) {
    legenda.innerHTML = elencoSimboliRistorante()
      .filter(function (s) { return s.v !== ""; })
      .map(function (s) { return '<span class="lg-voce">' + s.v + ' ' + s.t + '</span>'; })
      .join("");
  }

  function disegna(items) {
    if (conteggio) {
      conteggio.textContent = items.length === dati.length
        ? (dati.length + " ristoranti")
        : (items.length + (items.length === 1 ? " ristorante trovato" : " ristoranti trovati"));
    }
    if (!lista) return;
    if (!items.length) {
      lista.innerHTML = '<div class="guida-vuoto">Nessun ristorante corrisponde alla ricerca.</div>';
      return;
    }
    lista.innerHTML = items.map(function (r) {
      let btn = "";
      if (r.tel) btn += '<a class="btn btn--pieno" href="tel:' + esc(r.tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
      if (r.mappa) btn += '<a class="btn" href="' + urlMappaRistorante(r) + '" target="_blank" rel="noopener">Apri la mappa</a>';
      if (r.web) btn += '<a class="btn" href="' + esc(r.web) + '" target="_blank" rel="noopener">Sito</a>';
      btn += btnDoveDormire(r.citta);
      const simboli = r.simboli ? '<span class="rist-simboli">' + r.simboli + '</span>' : "";
      return '<article class="rist"' + attrCittaRistorante(r) + '>' +
        '<div class="rist-nome">' + esc(r.nome) + simboli + '</div>' +
        (r.luogo ? '<div class="rist-luogo">' + esc(r.luogo) + '</div>' : '<div class="rist-luogo rist-luogo--vuoto">zona non indicata</div>') +
        '<div class="azioni rist-azioni">' + btn + '</div>' +
      '</article>';
    }).join("");
  }

  function disegnaAlberghiZona(prov, regione) {
    const box = document.getElementById("guida-alberghi-zona");
    if (!box) return;
    if (!prov) {
      box.innerHTML = "";
      return;
    }
    const hotel = (window.HOTEL || []).filter(function (h) { return h.prov === prov && h.regione === regione; }).slice(0, 3);
    if (!hotel.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML =
      '<h2 class="guida-alberghi-titolo">Alberghi nella stessa zona</h2>' +
      '<div class="guida-lista">' +
      hotel.map(function (h) {
        let btn = "";
        if (h.tel) btn += '<a class="btn btn--pieno" href="tel:' + esc(h.tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
        if (h.mappa) btn += '<a class="btn" href="' + urlMappa(h.mappa, h.lat, h.lng, etichettaHotel(h)) + '" target="_blank" rel="noopener">Mappa</a>';
        if (h.web) btn += '<a class="btn" href="' + esc(h.web) + '" target="_blank" rel="noopener">Sito</a>';
        return '<article class="rist">' +
          '<div class="rist-nome">' + esc(h.nome) + '</div>' +
          (h.citta ? '<div class="rist-luogo">' + esc(h.citta) + '</div>' : '') +
          (btn ? '<div class="azioni rist-azioni">' + btn + '</div>' : '') +
        '</article>';
      }).join("") +
      '</div>';
  }

  function aggiornaProvince() {
    const selReg = document.getElementById("cerca-regione");
    const selProv = document.getElementById("cerca-provincia");
    if (!selReg || !selProv) return;
    const reg = selReg.value;
    const provs = reg && regprov[reg] ? regprov[reg] : [];
    if (provs.length) {
      selProv.innerHTML = '<option value="">Tutte le province</option>' +
        provs.map(function (p) { return '<option value="' + escV(p) + '">' + escV(p) + '</option>'; }).join("");
      selProv.disabled = false;
    } else {
      selProv.innerHTML = '<option value="">Tutte le province</option>';
      selProv.disabled = true;
    }
  }

  function filtra() {
    const q = normalizza((document.getElementById("cerca-nome") || {}).value || "");
    const reg = (document.getElementById("cerca-regione") || {}).value || "";
    const prov = (document.getElementById("cerca-provincia") || {}).value || "";
    const simbolo = (document.getElementById("cerca-simbolo-g") || {}).value || "";
    let items = dati;
    if (reg) items = items.filter(function (r) { return r.regione === reg; });
    if (prov) items = items.filter(function (r) { return r.prov === prov; });
    if (simbolo) items = items.filter(function (r) { return (r.note || "").indexOf(simbolo) !== -1; });
    if (q) items = items.filter(function (r) { return testoCombacia(r, q); });
    disegna(items);
    zonaCorrente = zonaUnica(items) ? [items[0].prov, items[0].regione] : ["", ""];
    disegnaAlberghiZona(zonaCorrente[0], zonaCorrente[1]);
  }
  let zonaCorrente = ["", ""];

  const inputNome = document.getElementById("cerca-nome");
  const selReg = document.getElementById("cerca-regione");
  const selProv = document.getElementById("cerca-provincia");
  const selSimbolo = document.getElementById("cerca-simbolo-g");

  const scriviUrlRitardato = creaScrittoreUrlRitardato(function () {
    return {
      q: (inputNome || {}).value || "",
      regione: (selReg || {}).value || "",
      provincia: (selProv || {}).value || "",
      simbolo: (selSimbolo || {}).value || "",
    };
  });

  if (inputNome) {
    inputNome.addEventListener("input", function () { filtra(); scriviUrlRitardato(); });
    inputNome.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        inputNome.blur();
      } else if (e.key === "Escape" && inputNome.value) {
        inputNome.value = "";
        filtra();
        scriviUrlRitardato();
      }
    });
  }
  if (selReg) {
    selReg.addEventListener("change", function () { aggiornaProvince(); filtra(); scriviUrlRitardato(); });
    selReg.addEventListener("click", function () { aggiornaProvince(); filtra(); });
  }
  if (selProv) selProv.addEventListener("change", function () { filtra(); scriviUrlRitardato(); });
  if (selSimbolo) selSimbolo.addEventListener("change", function () { filtra(); scriviUrlRitardato(); });

  /* stato iniziale dall'indirizzo: ?regione=&provincia=&simbolo=&q= (regione da
     sola esisteva gia' prima, es. guida.html?regione=Liguria: continua a
     funzionare). Ordine: regione, poi provincia (il menu dipende dalla regione),
     poi simbolo, poi q, infine un solo filtra(). Valori sconosciuti ignorati in
     silenzio. Nessun autofocus sul campo di ricerca. */
  let parametriUrl;
  try { parametriUrl = new URLSearchParams(window.location.search); } catch (e) { parametriUrl = new URLSearchParams(); }

  const regioneUrl = parametriUrl.get("regione");
  if (regioneUrl && selReg && regioni.indexOf(regioneUrl) !== -1) selReg.value = regioneUrl;
  aggiornaProvince();

  const provinciaUrl = parametriUrl.get("provincia");
  if (provinciaUrl && selProv && !selProv.disabled) {
    const provinceValide = Array.prototype.map.call(selProv.options, function (o) { return o.value; });
    if (provinceValide.indexOf(provinciaUrl) !== -1) selProv.value = provinciaUrl;
  }

  const simboloUrl = parametriUrl.get("simbolo");
  if (simboloUrl && selSimbolo) {
    const simboliValidi = Array.prototype.map.call(selSimbolo.options, function (o) { return o.value; });
    if (simboliValidi.indexOf(simboloUrl) !== -1) selSimbolo.value = simboloUrl;
  }

  const qUrl = parametriUrl.get("q");
  if (qUrl && inputNome) inputNome.value = qUrl;

  filtra();
  /* aria-live aggiunto DOPO il primo disegno: chi usa uno screen reader non
     sente annunciare il conteggio iniziale, solo i cambi successivi */
  if (conteggio) {
    setTimeout(function () {
      conteggio.setAttribute("aria-live", "polite");
      conteggio.setAttribute("aria-atomic", "true");
    }, 0);
  }
  costruisciPie(T42.sito);

  /* secondo tempo: hotel.js serve solo al riquadro «Alberghi nella stessa
     zona», in fondo all'elenco; arriva dopo il primo disegno e il riquadro
     si ridisegna con i filtri del momento */
  avviaSecondoTempo(window.HOTEL ? [] : ["hotel.js"], null, function () {
    disegnaAlberghiZona(zonaCorrente[0], zonaCorrente[1]);
    aggiungiDoveDormire(lista);
  });
}

/* ----------- AVVIO ----------- */
/* ----------- MENU DEL SITO (comune a tutte le pagine) -----------
   Pulsante a tre barrette fisso in alto a destra e pannello a tutto schermo,
   costruiti qui per ogni pagina che carica motore.js: il markup non è copiato
   nelle singole pagine. «Home» punta a "./index.html" (e non a "index.html",
   che ritorno.js riscriverebbe). Il pannello sta sotto il banner dei cookie di
   iubenda (z-index più basso), che resta cliccabile e raggiungibile da tastiera.
   A menu aperto la pagina non scorre: overflow nascosto su html e body, Lenis
   fermato (window.vpdLenis, se la pagina lo usa) e data-lenis-prevent sul
   pannello. */
const MENU_VOCI = [
  { t: "Home", href: "./index.html", pagine: ["home"] },
  { t: "Racconti", href: "./index.html#categorie", pagine: ["categoria", "racconto", "storia", "manifesto"] },
  { t: "Itinerari", href: "itinerari.html", pagine: ["itinerari", "itinerario"] },
  { t: "Escape", href: "escape-elenco.html", pagine: ["escape-elenco", "escape"] },
  { t: "Alberghi", href: "hotel.html", pagine: ["hotel"] },
  { t: "Ristoranti", href: "guida.html", pagine: ["guida"] },
  { t: "Mappa", href: "mappa.html", pagine: ["mappa"] },
  { t: "In movimento", href: "in-movimento.html", pagine: ["in-movimento"] },
  { t: "Chi siamo", href: "chisiamo.html", pagine: ["chisiamo"] }
];
/* pagine che sono esattamente la voce (aria-current="page"); per le altre
   della stessa sezione (un racconto, un Escape, un itinerario) la voce è
   evidenziata come sezione (aria-current="true") */
const MENU_PAGINE_ESATTE = ["home", "itinerari", "escape-elenco", "hotel", "guida", "mappa", "in-movimento", "chisiamo"];

function costruisciMenu() {
  if (document.getElementById("menu-bottone")) return;
  const pagina = (document.body && document.body.dataset.pagina) || "";
  const barrette = '<span class="menu-barrette" aria-hidden="true"><span></span><span></span><span></span></span>';
  const voci = MENU_VOCI.map(function (v) {
    let corrente = "";
    if (v.pagine.indexOf(pagina) !== -1) {
      corrente = ' aria-current="' + (MENU_PAGINE_ESATTE.indexOf(pagina) !== -1 ? "page" : "true") + '"';
    }
    return '<li><a class="menu-voce" href="' + v.href + '"' + corrente + '>' + esc(v.t) + '</a></li>';
  }).join("");

  const bottone = document.createElement("button");
  bottone.id = "menu-bottone";
  bottone.className = "menu-bottone";
  bottone.type = "button";
  bottone.setAttribute("aria-expanded", "false");
  bottone.setAttribute("aria-controls", "menu-pannello");
  bottone.setAttribute("aria-label", "Apri il menu");
  bottone.innerHTML = barrette;

  const pannello = document.createElement("div");
  pannello.id = "menu-pannello";
  pannello.className = "menu-pannello";
  pannello.setAttribute("role", "dialog");
  pannello.setAttribute("aria-label", "Menu del sito");
  pannello.setAttribute("data-lenis-prevent", "");
  pannello.hidden = true;
  pannello.innerHTML =
    '<div class="menu-testa">' +
      '<span class="menu-marchio">Viaggio<em>per</em>due</span>' +
      '<button class="menu-chiudi" id="menu-chiudi" type="button" aria-label="Chiudi il menu">' +
        '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>' +
        '<span class="menu-chiudi-testo" aria-hidden="true">chiudi</span>' +
      '</button>' +
    '</div>' +
    '<nav class="menu-nav" aria-label="Sezioni del sito"><ul class="menu-elenco">' + voci + '</ul></nav>';

  /* velo sulla pagina dietro il pannello: un clic lo chiude (sopra i 600 px,
     dove il pannello è largo 440 px e il velo resta in vista) */
  const velo = document.createElement("div");
  velo.className = "menu-velo";
  velo.setAttribute("aria-hidden", "true");
  velo.hidden = true;

  /* primo elemento del body: il pulsante è il primo punto raggiunto col tasto Tab */
  document.body.insertBefore(pannello, document.body.firstChild);
  document.body.insertBefore(velo, document.body.firstChild);
  document.body.insertBefore(bottone, document.body.firstChild);

  const chiudiBtn = pannello.querySelector("#menu-chiudi");
  let aperto = false;

  function focalizzabili() {
    return Array.prototype.slice.call(pannello.querySelectorAll("a[href], button"));
  }
  /* il banner dei cookie di iubenda resta utilizzabile anche a menu aperto */
  function dentroIubenda(el) {
    return !!(el && el.closest && el.closest("#iubenda-cs-banner, [id^='iubenda'], [class*='iubenda']"));
  }

  /* apertura: velo (0,3 s), pannello da destra (0,4 s, dopo 0,15 s), voci in
     dissolvenza (0,3 s, dopo 0,55 s): 0,85 s in tutto. Chiusura: velo, pannello e
     voci sfumano insieme in 0,4 s. Con prefers-reduced-motion niente animazioni
     (le regole sono in stile.css): il pannello sparisce subito. */
  const movimentoRidotto = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let timerChiusura = null;
  function fineChiusura() {
    timerChiusura = null;
    velo.hidden = true;
    pannello.hidden = true;
    velo.classList.remove("menu-esce");
    pannello.classList.remove("menu-esce");
  }

  function apri() {
    if (aperto) return;
    aperto = true;
    if (timerChiusura) { clearTimeout(timerChiusura); timerChiusura = null; }
    velo.classList.remove("menu-esce");
    pannello.classList.remove("menu-esce");
    velo.hidden = false;
    pannello.hidden = false;
    velo.classList.add("menu-entra");
    pannello.classList.add("menu-entra");
    document.documentElement.classList.add("menu-aperto");
    if (window.vpdLenis && typeof window.vpdLenis.stop === "function") window.vpdLenis.stop();
    bottone.setAttribute("aria-expanded", "true");
    bottone.setAttribute("aria-label", "Chiudi il menu");
    const attuale = pannello.querySelector(".menu-voce[aria-current]");
    (attuale || chiudiBtn).focus({ preventScroll: true });
  }

  function chiudi(restituisciFocus) {
    if (!aperto) return;
    aperto = false;
    velo.classList.remove("menu-entra");
    pannello.classList.remove("menu-entra");
    if (movimentoRidotto.matches) fineChiusura();
    else {
      velo.classList.add("menu-esce");
      pannello.classList.add("menu-esce");
      timerChiusura = setTimeout(fineChiusura, 400);
    }
    document.documentElement.classList.remove("menu-aperto");
    if (window.vpdLenis && typeof window.vpdLenis.start === "function") window.vpdLenis.start();
    bottone.setAttribute("aria-expanded", "false");
    bottone.setAttribute("aria-label", "Apri il menu");
    if (restituisciFocus !== false) bottone.focus({ preventScroll: true });
  }

  bottone.addEventListener("click", function () { if (aperto) chiudi(); else apri(); });
  chiudiBtn.addEventListener("click", function () { chiudi(); });
  velo.addEventListener("click", function () { chiudi(); });
  pannello.addEventListener("click", function (e) {
    const voce = e.target.closest && e.target.closest("a.menu-voce");
    if (voce) chiudi();
  });

  document.addEventListener("keydown", function (e) {
    if (!aperto) return;
    if (e.key === "Escape" || e.key === "Esc") {
      if (dentroIubenda(document.activeElement)) return;
      e.preventDefault();
      chiudi();
      return;
    }
    if (e.key === "Tab" && pannello.contains(document.activeElement)) {
      const el = focalizzabili();
      const primo = el[0], ultimo = el[el.length - 1];
      if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
    }
  });
  /* se il focus esce dal pannello (clic o Tab da fuori), torna dentro,
     salvo che vada nel banner dei cookie */
  document.addEventListener("focusin", function (e) {
    if (!aperto) return;
    if (pannello.contains(e.target) || dentroIubenda(e.target)) return;
    chiudiBtn.focus({ preventScroll: true });
  });
  /* ritorno con il tasto Indietro (pagina ripresa dalla cache): menu chiuso */
  window.addEventListener("pageshow", function (e) { if (e.persisted) { chiudi(false); fineChiusura(); } });

  /* aspetto del pulsante: in cima alla pagina fondo trasparente, linee chiare se
     sotto c'è una foto (immagine, video, fondo con immagine o sfumatura) e blu
     scuro se c'è un fondo chiaro; dopo lo scorrimento fondo carta. Sulle pagine
     di guida e alberghi segna anche quando la barra di ricerca è fissata in cima. */
  const barra = document.querySelector(".guida-ricerca");
  function sottoEFoto() {
    const r = bottone.getBoundingClientRect();
    const punti = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    for (let i = 0; i < punti.length; i++) {
      const el = punti[i];
      if (bottone.contains(el)) continue;
      if (/^(IMG|VIDEO|IFRAME|PICTURE|CANVAS)$/.test(el.tagName)) return true;
      const st = getComputedStyle(el);
      if (st.backgroundImage && st.backgroundImage !== "none") return true;
      const m = /rgba?\(([^)]+)\)/.exec(st.backgroundColor || "");
      if (m) {
        const v = m[1].split(",").map(Number);
        const alfa = v.length > 3 ? v[3] : 1;
        if (alfa >= 0.5) return (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) < 140;
      }
    }
    return false;
  }
  let inAttesa = false;
  function aggiornaAspetto() {
    inAttesa = false;
    const scorso = window.scrollY > 4;
    bottone.classList.toggle("menu-bottone--scorso", scorso);
    bottone.classList.toggle("menu-bottone--chiaro", !scorso && sottoEFoto());
    if (barra) barra.classList.toggle("guida-ricerca--fissata", barra.getBoundingClientRect().top <= 0.5 && window.scrollY > 0);
  }
  function chiediAggiornamento() {
    if (inAttesa) return;
    inAttesa = true;
    requestAnimationFrame(aggiornaAspetto);
  }
  window.addEventListener("scroll", chiediAggiornamento, { passive: true });
  window.addEventListener("resize", chiediAggiornamento);
  window.addEventListener("load", chiediAggiornamento);
  aggiornaAspetto();
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.body.dataset.pagina === "home") costruisciHome();
  if (document.body.dataset.pagina === "categoria") costruisciCategoria();
  if (document.body.dataset.pagina === "racconto") costruisciRacconto();
  if (document.body.dataset.pagina === "manifesto") costruisciManifesto();
  if (document.body.dataset.pagina === "mappa") costruisciMappa();
  if (document.body.dataset.pagina === "storia") costruisciStoria();
  if (document.body.dataset.pagina === "itinerario") costruisciItinerario();
  if (document.body.dataset.pagina === "itinerari") costruisciItinerari();
  if (document.body.dataset.pagina === "escape") costruisciEscape();
  if (document.body.dataset.pagina === "escape-elenco") costruisciEscapeElenco();
  if (document.body.dataset.pagina === "in-movimento") costruisciInMovimento();
  if (document.body.dataset.pagina === "guida") costruisciGuida();
   if (document.body.dataset.pagina === "hotel") costruisciHotel();
  /* chisiamo.html disegna da sé intestazione e testo: qui solo il footer */
  if (document.body.dataset.pagina === "chisiamo") costruisciPie(T42.sito);
  costruisciConcierge();
  costruisciMenu();
  document.body.classList.add("pronto");
});
function costruisciHotel() {
  document.title = "Guida agli alberghi · " + T42.sito.nome;
  const dati = (window.HOTEL || []).slice();
  const regprov = window.HOTEL_PROVCITTA || {};
  let cittaFiltro = "";
  const intest = document.getElementById("guida-intestazione");
  if (intest) {
    intest.innerHTML =
      '<a class="ritorno" href="index.html" aria-label="Home"><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" style="vertical-align:middle"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="#4A6FA5"/></svg></a>' +
      '<div class="occhiello anima d1">' + esc(T42.sito.sigla) + ' · Viaggioperdue</div>' +
      '<h1 class="anima d2">Guida agli alberghi</h1>' +
      '<p class="guida-sub anima d3">' + dati.length + ' alberghi, ricercabili per nome, regione o provincia.</p>';
  }
  const regioni = Object.keys(regprov).sort(function (a, b) { return a.localeCompare(b, "it"); });
  const barra = document.getElementById("guida-ricerca");
  if (barra) {
    barra.innerHTML =
      '<div class="cerca-campo cerca-campo--largo"><input type="search" id="cerca-nome-h" placeholder="Cerca un albergo per nome…" aria-label="Cerca un albergo per nome, città o regione" autocomplete="off"' +
      ' inputmode="search" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div>' +
      '<div class="cerca-campo"><select id="cerca-regione-h" aria-label="Regione"><option value="">Tutte le regioni</option>' +
      regioni.map(function (r) { return '<option value="' + esc(r) + '">' + esc(r) + '</option>'; }).join("") +
      '</select></div>' +
      '<div class="cerca-campo"><select id="cerca-provincia-h" disabled aria-label="Provincia"><option value="">Tutte le province</option></select></div>' +
      '<div class="cerca-campo"><select id="cerca-simbolo-h" aria-label="Simbolo"><option value="">Tutti i simboli</option>' +
      '<option value="🌅">🌅 Pied dans l\'eau</option>' +
      '<option value="🌄">🌄 Splendida vista</option>' +
      '<option value="🌳">🌳 Isolato</option>' +
      '<option value="♥️">♥️ Charme</option>' +
      '<option value="⛱️">⛱️ Spiaggia privata</option>' +
      '<option value="👑">👑 Grande tradizione</option>' +
      '<option value="⛰️">⛰️ Montagna</option>' +
      '</select></div>';
  }
  const conteggio = document.getElementById("guida-conteggio");
  const lista = document.getElementById("guida-lista");
  function disegna(items) {
    if (conteggio) {
      conteggio.textContent = items.length === dati.length
        ? (dati.length + " alberghi")
        : (items.length + (items.length === 1 ? " albergo trovato" : " alberghi trovati"));
    }
    if (!lista) return;
    if (!items.length) {
      lista.innerHTML = '<div class="guida-vuoto">Nessun albergo corrisponde alla ricerca.</div>';
      return;
    }
    lista.innerHTML = items.map(function (r) {
      let btn = "";
      if (r.tel) btn += '<a class="btn btn--pieno" href="tel:' + esc(r.tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
      else if (r.cellulare) btn += '<a class="btn btn--pieno" href="tel:' + esc(r.cellulare.replace(/[^\d+]/g, "")) + '">Chiama</a>';
      if (r.mappa) btn += '<a class="btn" href="' + urlMappa(r.mappa, r.lat, r.lng, etichettaHotel(r)) + '" target="_blank" rel="noopener">Mappa</a>';
      if (r.web) btn += '<a class="btn" href="' + esc(r.web) + '" target="_blank" rel="noopener">Sito</a>';
      return '<article class="rist">' +
        '<div class="rist-nome">' + esc(r.nome) + '</div>' +
        (r.luogo ? '<div class="rist-luogo">' + esc(r.luogo) + '</div>' : '<div class="rist-luogo rist-luogo--vuoto">zona non indicata</div>') +
        '<div class="azioni rist-azioni">' + btn + '</div>' +
      '</article>';
    }).join("");
  }
  function disegnaRistorantiZona(prov, citta, simbolo, regione) {
    const box = document.getElementById("guida-ristoranti-zona");
    if (!box) return;
    if (!prov && !citta) {
      box.innerHTML = "";
      return;
    }
    let ristoranti = citta ? (window.GUIDA || []).filter(function (r) { return r.citta === citta; }) : [];
    if (!ristoranti.length) {
      ristoranti = (window.GUIDA || []).filter(function (r) { return r.prov === prov && r.regione === regione; });
    }
    if (simbolo === "🌅") {
      ristoranti = ristoranti.filter(function (r) { return (r.note || "").indexOf("🌅") !== -1; });
    }
    ristoranti = ristoranti.slice(0, 3);
    if (!ristoranti.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML =
      '<h2 class="guida-alberghi-titolo">Ristoranti nella stessa zona</h2>' +
      '<div class="guida-lista">' +
      ristoranti.map(function (r) {
        let btn = "";
        if (r.tel) btn += '<a class="btn btn--pieno" href="tel:' + esc(r.tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
        if (r.mappa) btn += '<a class="btn" href="' + urlMappaRistorante(r) + '" target="_blank" rel="noopener">Mappa</a>';
        if (r.web) btn += '<a class="btn" href="' + esc(r.web) + '" target="_blank" rel="noopener">Sito</a>';
        btn += btnDoveDormire(r.citta);
        return '<article class="rist"' + attrCittaRistorante(r) + '>' +
          '<div class="rist-nome">' + esc(r.nome) + '</div>' +
          (r.citta ? '<div class="rist-luogo">' + esc(r.citta) + '</div>' : '') +
          (btn ? '<div class="azioni rist-azioni">' + btn + '</div>' : '') +
        '</article>';
      }).join("") +
      '</div>';
  }

  function aggiornaProvince() {
    const selReg = document.getElementById("cerca-regione-h");
    const selProv = document.getElementById("cerca-provincia-h");
    if (!selReg || !selProv) return;
    const reg = selReg.value;
    const provs = reg && regprov[reg] ? regprov[reg] : [];
    if (provs.length) {
      selProv.innerHTML = '<option value="">Tutte le province</option>' +
        provs.map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join("");
      selProv.disabled = false;
    } else {
      selProv.innerHTML = '<option value="">Tutte le province</option>';
      selProv.disabled = true;
    }
  }
  function filtra() {
    const q = normalizza((document.getElementById("cerca-nome-h") || {}).value || "");
    const reg = (document.getElementById("cerca-regione-h") || {}).value || "";
    const prov = (document.getElementById("cerca-provincia-h") || {}).value || "";
    const simbolo = (document.getElementById("cerca-simbolo-h") || {}).value || "";
    let items = dati;
    if (cittaFiltro) {
      const kc = chiaveCitta(cittaFiltro);
      items = items.filter(function (r) { return chiaveCitta(r.citta) === kc; });
    }
    if (reg) items = items.filter(function (r) { return r.regione === reg; });
    if (prov) items = items.filter(function (r) { return r.prov === prov; });
    if (simbolo) items = items.filter(function (r) {
      const note = r.note || "";
      if (simbolo === "⛰️") return note.indexOf("⛰️") !== -1 || note.indexOf("⛰") !== -1;
      return note.indexOf(simbolo) !== -1;
    });
    if (q) items = items.filter(function (r) { return testoCombacia(r, q); });
    disegna(items);
    zonaCorrente = zonaUnica(items) ? [items[0].prov, items[0].citta, simbolo, items[0].regione] : ["", "", "", ""];
    disegnaRistorantiZona(zonaCorrente[0], zonaCorrente[1], zonaCorrente[2], zonaCorrente[3]);
  }
  let zonaCorrente = ["", "", "", ""];
  const inputNome = document.getElementById("cerca-nome-h");
  const selReg = document.getElementById("cerca-regione-h");
  const selProv = document.getElementById("cerca-provincia-h");
  const selSimbolo = document.getElementById("cerca-simbolo-h");

  const scriviUrlRitardato = creaScrittoreUrlRitardato(function () {
    return {
      citta: cittaFiltro,
      q: (inputNome || {}).value || "",
      regione: (selReg || {}).value || "",
      provincia: (selProv || {}).value || "",
      simbolo: (selSimbolo || {}).value || "",
    };
  });

  /* filtro per citta' (?citta=, dal bottone «Dove dormire» dei ristoranti):
     citta' esatta, confrontata con chiaveCitta; si somma agli altri filtri ed
     e' mostrato come «Alberghi a <citta'>» con il bottone per toglierlo. Una
     citta' senza alberghi e' ignorata in silenzio, come gli altri parametri. */
  function disegnaFiltroCitta() {
    let box = document.getElementById("filtro-citta");
    if (!cittaFiltro) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement("div");
      box.id = "filtro-citta";
      box.className = "filtro-citta";
      if (conteggio && conteggio.parentNode) conteggio.parentNode.insertBefore(box, conteggio);
      else if (lista && lista.parentNode) lista.parentNode.insertBefore(box, lista);
    }
    box.innerHTML = '<span class="filtro-citta-testo">Alberghi a ' + esc(cittaFiltro) + '</span>' +
      '<button type="button" class="filtro-citta-togli" aria-label="Togli il filtro: alberghi a ' + esc(cittaFiltro) + '">×</button>';
    box.querySelector(".filtro-citta-togli").addEventListener("click", function () {
      cittaFiltro = "";
      disegnaFiltroCitta();
      filtra();
      scriviIndirizzo({
        q: (inputNome || {}).value || "",
        regione: (selReg || {}).value || "",
        provincia: (selProv || {}).value || "",
        simbolo: (selSimbolo || {}).value || "",
      });
    });
  }

  if (inputNome) {
    inputNome.addEventListener("input", function () { filtra(); scriviUrlRitardato(); });
    inputNome.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        inputNome.blur();
      } else if (e.key === "Escape" && inputNome.value) {
        inputNome.value = "";
        filtra();
        scriviUrlRitardato();
      }
    });
  }
  if (selReg) selReg.addEventListener("change", function () { aggiornaProvince(); filtra(); scriviUrlRitardato(); });
  if (selProv) selProv.addEventListener("change", function () { filtra(); scriviUrlRitardato(); });
  if (selSimbolo) selSimbolo.addEventListener("change", function () { filtra(); scriviUrlRitardato(); });
  const legendaH = document.getElementById("guida-legenda");
  if (legendaH) { legendaH.innerHTML = "<span class=lg-voce>🌅 Pied dans l’eau</span>" + "<span class=lg-voce>🌄 Splendida vista</span>" + "<span class=lg-voce>🌳 Albergo isolato</span>" + "<span class=lg-voce>♥️ Albergo di charme</span>" + "<span class=lg-voce>⛱️ Spiaggia privata</span>" + "<span class=lg-voce>⛰️ Albergo di montagna</span>" + "<span class=lg-voce>👑 Grande tradizione</span>"; }

  /* stato iniziale dall'indirizzo: stesso schema di guida.html, oggi assente qui */
  let parametriUrl;
  try { parametriUrl = new URLSearchParams(window.location.search); } catch (e) { parametriUrl = new URLSearchParams(); }

  const regioneUrl = parametriUrl.get("regione");
  if (regioneUrl && selReg && regioni.indexOf(regioneUrl) !== -1) selReg.value = regioneUrl;
  aggiornaProvince();

  const provinciaUrl = parametriUrl.get("provincia");
  if (provinciaUrl && selProv && !selProv.disabled) {
    const provinceValide = Array.prototype.map.call(selProv.options, function (o) { return o.value; });
    if (provinceValide.indexOf(provinciaUrl) !== -1) selProv.value = provinciaUrl;
  }

  const simboloUrl = parametriUrl.get("simbolo");
  if (simboloUrl && selSimbolo) {
    const simboliValidi = Array.prototype.map.call(selSimbolo.options, function (o) { return o.value; });
    if (simboliValidi.indexOf(simboloUrl) !== -1) selSimbolo.value = simboloUrl;
  }

  const qUrl = parametriUrl.get("q");
  if (qUrl && inputNome) inputNome.value = qUrl;

  const cittaUrl = parametriUrl.get("citta");
  if (cittaUrl) {
    const kc = chiaveCitta(cittaUrl);
    const trovato = dati.find(function (h) { return chiaveCitta(h.citta) === kc; });
    if (trovato) cittaFiltro = trovato.citta;
  }
  disegnaFiltroCitta();

  filtra();
  /* aria-live aggiunto DOPO il primo disegno: chi usa uno screen reader non
     sente annunciare il conteggio iniziale, solo i cambi successivi */
  if (conteggio) {
    setTimeout(function () {
      conteggio.setAttribute("aria-live", "polite");
      conteggio.setAttribute("aria-atomic", "true");
    }, 0);
  }
  costruisciPie(T42.sito);

  /* secondo tempo: guida.js serve solo al riquadro «Ristoranti nella stessa
     zona», in fondo all'elenco; arriva dopo il primo disegno e il riquadro
     si ridisegna con i filtri del momento */
  avviaSecondoTempo(window.GUIDA ? [] : ["guida.js"], null, function () {
    disegnaRistorantiZona(zonaCorrente[0], zonaCorrente[1], zonaCorrente[2], zonaCorrente[3]);
  });
}

/* ----------- CONCIERGE (assistente flottante, presente su tutte le pagine) ----------- */
/* BANNER DEI COOKIE: chiama fatto() quando il banner di iubenda non è (più)
   aperto. Il banner (#iubenda-cs-banner, figlio di body, classe
   iubenda-cs-visible quando è aperto) viene rimosso dal DOM dopo «Rifiuta» o
   «Accetta». Misure di dicembre 2026 sulla home (4G lento, CPU×4): compare circa
   1,5 s dopo la costruzione della pagina; se non è comparso entro
   ATTESA_MAX_BANNER si va avanti. Subito, come prima, se la scelta sui cookie è
   già stata fatta (cookie _iub_cs-…) o se gli script di iubenda non sono stati
   caricati (bloccati: mancano __gpp e _iub.autoblockingVersion). */
const ATTESA_MAX_BANNER = 4000;
function bannerCookieAperto() {
  const ban = document.getElementById("iubenda-cs-banner");
  if (!ban || !ban.classList.contains("iubenda-cs-visible")) return false;
  /* niente controllo sull'opacità: il banner riceve la classe con opacità 0 e
     poi sfuma fino a 1 senza altre modifiche al DOM */
  const cs = getComputedStyle(ban);
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  const scatola = ban.querySelector(".iubenda-cs-container") || ban;
  return scatola.getBoundingClientRect().height > 0;
}
function dopoBannerCookie(fatto) {
  const iub = window._iub || {};
  const iubendaCaricato = typeof window.__gpp === "function" || iub.autoblockingVersion != null;
  const sceltaFatta = /(?:^|;\s*)_iub_cs-\d+=/.test(document.cookie);
  if (!iubendaCaricato || sceltaFatta) { fatto(); return; }
  let finito = false, visto = false, timer = null, osservaBanner = null;
  function fine() {
    if (finito) return;
    finito = true;
    clearTimeout(timer);
    osservaBody.disconnect();
    if (osservaBanner) osservaBanner.disconnect();
    fatto();
  }
  function controlla() {
    const ban = document.getElementById("iubenda-cs-banner");
    /* il banner cambia stato con classe o stile: lo si osserva direttamente */
    if (ban && !osservaBanner) {
      osservaBanner = new MutationObserver(controlla);
      osservaBanner.observe(ban, { attributes: true, attributeFilter: ["class", "style"] });
    }
    if (bannerCookieAperto()) { visto = true; clearTimeout(timer); return; }
    if (visto) fine(); /* era aperto e ora non lo è più (rimosso o nascosto) */
  }
  /* il banner viene aggiunto e poi rimosso come figlio diretto di body */
  const osservaBody = new MutationObserver(controlla);
  osservaBody.observe(document.body, { childList: true });
  timer = setTimeout(function () { if (!visto) fine(); }, ATTESA_MAX_BANNER);
  controlla();
}

function costruisciConcierge() {
  function elencoSimboliAlbergo() {
    const trovati = new Set();
    (window.HOTEL || []).forEach(function (h) {
      const note = h.note || "";
      (note.match(/\p{Extended_Pictographic}️?/gu) || []).forEach(function (s) { trovati.add(s); });
    });
    const etichette = {};
    SIMBOLI_ALBERGO.forEach(function (s) { etichette[s.v] = s.t; });
    const ordinati = SIMBOLI_ALBERGO.map(function (s) { return s.v; }).filter(function (s) { return trovati.has(s); });
    Array.from(trovati).sort().forEach(function (s) {
      if (ordinati.indexOf(s) === -1) ordinati.push(s);
    });
    return [{ v: "", t: "Qualsiasi", icona: "✨" }].concat(
      ordinati.map(function (s) { return { v: s, t: etichette[s] || s }; })
    );
  }
  const SIMBOLI_ALBERGO = [
    { v: "🌅", t: "Pied dans l'eau" },
    { v: "🌳", t: "Isolato" },
    { v: "♥️", t: "Charme" },
    { v: "⛱️", t: "Spiaggia privata" },
    { v: "⛰️", t: "Montagna" },
    { v: "👑", t: "Grande tradizione" },
    { v: "🌄", t: "Splendida vista" }
  ];

  const host = document.createElement("div");
  host.innerHTML =
    '<button id="conc-bottone" class="conc-bottone" type="button" aria-haspopup="dialog" aria-label="Apri l\'assistente di viaggio">🛎️</button>' +
    '<div id="conc-overlay" class="conc-overlay" data-lenis-prevent hidden>' +
      '<div class="conc-modale" role="dialog" aria-modal="true" aria-label="Assistente di viaggio">' +
        '<button id="conc-chiudi" class="conc-chiudi" type="button" aria-label="Chiudi">×</button>' +
        '<div id="conc-passi" class="conc-passi">' +
          '<span class="conc-passo" data-passo="1"></span>' +
          '<span class="conc-passo" data-passo="2"></span>' +
          '<span class="conc-passo" data-passo="3"></span>' +
        '</div>' +
        '<div id="conc-corpo" class="conc-corpo"></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(host);

  /* overlay di benvenuto, solo al primissimo accesso; compare dopo che il
     banner dei cookie di iubenda è stato chiuso (sui telefoni i due si coprono) */
  if (!localStorage.getItem("vpd-benvenuto-visto")) dopoBannerCookie(function () {
    const benvenuto = document.createElement("div");
    benvenuto.innerHTML =
      '<div id="benvenuto-overlay" class="conc-overlay" data-lenis-prevent>' +
        '<div class="conc-modale" role="dialog" aria-modal="true" aria-label="Benvenuto">' +
          '<button id="benvenuto-chiudi" class="conc-chiudi" type="button" aria-label="Chiudi">×</button>' +
          '<div class="conc-corpo">' +
            '<p class="conc-titolo">Benvenuto su Viaggioperdue</p>' +
            '<p>Puoi sfogliare liberamente, oppure lasciarti guidare dal Concierge. Bastano trenta secondi.</p>' +
            '<div class="conc-azioni-step">' +
              '<button class="conc-rifai" id="benvenuto-esplora" type="button">Esplora da solo</button>' +
              '<button class="conc-avanti" id="benvenuto-apri" type="button">Apri il Concierge →</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(benvenuto);

    const bOverlay = document.getElementById("benvenuto-overlay");
    function chiudiBenvenuto() {
      bOverlay.remove();
      localStorage.setItem("vpd-benvenuto-visto", "1");
    }
    document.getElementById("benvenuto-chiudi").addEventListener("click", chiudiBenvenuto);
    document.getElementById("benvenuto-esplora").addEventListener("click", chiudiBenvenuto);
    document.getElementById("benvenuto-apri").addEventListener("click", function () {
      chiudiBenvenuto();
      apri();
    });
  });

  const bottone = document.getElementById("conc-bottone");
  const overlay = document.getElementById("conc-overlay");
  const chiudiBtn = document.getElementById("conc-chiudi");
  const passiEl = document.getElementById("conc-passi");
  const corpo = document.getElementById("conc-corpo");

  let stato = { tipo: null, regione: null, simbolo: null, step: 1 };

  /* carica guida.js / hotel.js al volo se la pagina non li ha già inclusi
     (index.html e la maggior parte delle pagine non li caricano); caricaScript
     è condiviso: se il secondo tempo di itinerario/escape li sta già caricando,
     il concierge aspetta la stessa richiesta */
  let promessaGuida = null;
  let promessaHotel = null;
  let promessaItinerari = null;
  let promessaEscape = null;

  function assicuraDati(tipo) {
    if (tipo === "ristorante") {
      if (window.GUIDA_REGPROV) return Promise.resolve();
      if (!promessaGuida) promessaGuida = caricaScript("guida.js");
      return promessaGuida;
    }
    if (tipo === "itinerario") {
      if (T42.itinerari) return Promise.resolve();
      if (!promessaItinerari) promessaItinerari = caricaScript("itinerari.js");
      return promessaItinerari;
    }
    if (tipo === "escape") {
      if (T42.escape) return Promise.resolve();
      if (!promessaEscape) promessaEscape = caricaScript("escape.js");
      return promessaEscape;
    }
    if (window.HOTEL_PROVCITTA) return Promise.resolve();
    if (!promessaHotel) promessaHotel = caricaScript("hotel.js");
    return promessaHotel;
  }

  function aggiornaPassi() {
    passiEl.style.visibility = stato.step > 3 ? "hidden" : "visible";
    passiEl.querySelectorAll(".conc-passo").forEach(function (el) {
      const n = Number(el.dataset.passo);
      el.classList.toggle("attivo", n === stato.step);
      el.classList.toggle("fatto", n < stato.step);
    });
  }

  function renderStep1() {
    corpo.innerHTML =
      '<div class="conc-titolo">Non sai dove andare? Il nostro concierge digitale ti offre un suggerimento.</div>' +
      '<button class="conc-opzione conc-opzione--ispira" type="button" data-tipo="ispira">✨<span>Lasciati ispirare</span></button>' +
      '<div class="conc-opzioni">' +
        '<button class="conc-opzione" type="button" data-tipo="ristorante">🍽️<span>Ristorante</span></button>' +
        '<button class="conc-opzione" type="button" data-tipo="albergo">🛏️<span>Albergo</span></button>' +
        '<button class="conc-opzione" type="button" data-tipo="itinerario">🗺️<span>Itinerario</span></button>' +
        '<button class="conc-opzione" type="button" data-tipo="escape">🧳<span>Escape</span></button>' +
      '</div>';
  }

  function renderStep2() {
    let regioni;
    if (stato.tipo === "itinerario" || stato.tipo === "escape") {
      const insieme = new Set();
      const fonte = stato.tipo === "itinerario" ? T42.itinerari : T42.escape;
      Object.values(fonte || {}).forEach(function (it) { if (it.regione) insieme.add(it.regione); });
      regioni = Array.from(insieme).sort(function (a, b) { return a.localeCompare(b, "it"); });
    } else {
      const regprov = stato.tipo === "ristorante" ? (window.GUIDA_REGPROV || {}) : (window.HOTEL_PROVCITTA || {});
      regioni = Object.keys(regprov).sort(function (a, b) { return a.localeCompare(b, "it"); });
    }
    corpo.innerHTML =
      '<div class="conc-titolo">Dove?</div>' +
      '<select id="conc-regione" class="conc-select">' +
        '<option value="">Scegli una regione…</option>' +
        regioni.map(function (r) {
          return '<option value="' + esc(r) + '"' + (r === stato.regione ? " selected" : "") + '>' + esc(r) + '</option>';
        }).join("") +
      '</select>' +
      '<div class="conc-azioni-step">' +
        '<button class="conc-indietro" type="button">← Indietro</button>' +
        '<button class="conc-avanti" id="conc-avanti-2" type="button"' + (stato.regione ? "" : " disabled") + '>Continua →</button>' +
      '</div>';
  }

  function renderStep3() {
    const simboli = stato.tipo === "ristorante" ? elencoSimboliRistorante() : elencoSimboliAlbergo();
    corpo.innerHTML =
      '<div class="conc-titolo">Che tipo?</div>' +
      '<div class="conc-opzioni conc-opzioni--simboli">' +
        simboli.map(function (s) {
          return '<button class="conc-opzione conc-opzione--simbolo" type="button" data-simbolo="' + esc(s.v) + '">' + esc(s.icona || s.v) + '<span>' + esc(s.t) + '</span></button>';
        }).join("") +
      '</div>' +
      '<div class="conc-azioni-step"><button class="conc-indietro" type="button">← Indietro</button></div>';
  }

  function suggerimenti() {
    let match;
    if (stato.tipo === "itinerario" || stato.tipo === "escape") {
      const fonte = stato.tipo === "itinerario" ? T42.itinerari : T42.escape;
      const tutti = Object.keys(fonte || {}).map(function (chiave) {
        return Object.assign({ chiave: chiave }, fonte[chiave]);
      });
      match = tutti.filter(function (it) { return it.regione === stato.regione; });
    } else {
      const dati = stato.tipo === "ristorante" ? (window.GUIDA || []) : (window.HOTEL || []);
      match = dati.filter(function (r) {
        return r.regione === stato.regione && (r.note || "").indexOf(stato.simbolo) !== -1;
      });
    }
    console.log("[Concierge] suggerimenti() → stato.tipo =", JSON.stringify(stato.tipo),
      "stato.regione =", JSON.stringify(stato.regione),
      "stato.simbolo =", JSON.stringify(stato.simbolo),
      "risultati trovati =", match.length);
    const mischiati = match.slice();
    for (let i = mischiati.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = mischiati[i]; mischiati[i] = mischiati[j]; mischiati[j] = tmp;
    }
    if (stato.tipo === "itinerario" || stato.tipo === "escape" || stato.simbolo === "") return mischiati;
    const LIMITE = 20;
    let risultato;
    if (match.length <= LIMITE) {
      risultato = match.slice(); // ordine naturale, non mescolato, se rientra nel limite
    } else {
      risultato = mischiati.slice(0, LIMITE); // altrimenti mescolato, tetto a 20
    }
    risultato.totaleReale = match.length;
    return risultato;
  }

  /* «Lasciati ispirare»: una sola domanda (fine settimana o settimana), poi una
     proposta a caso. Fine settimana: una localita' con almeno un ristorante e
     almeno un albergo nella stessa citta' (chiaveCitta, come «Dove dormire»)
     oppure un Escape, tutti con la stessa probabilita'. Settimana o piu': un
     itinerario. «Un'altra proposta» non ripete quella appena mostrata. I file
     di dati si chiedono solo dopo la risposta. Le localita' del fine
     settimana sono solo europee (localitaFineSettimana, fuori dal concierge). */
  let poolIspira = { weekend: null, settimana: null };
  let ultimaIspira = { weekend: null, settimana: null };
  function mescola(a) {
    const m = a.slice();
    for (let i = m.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = m[i]; m[i] = m[j]; m[j] = tmp;
    }
    return m;
  }
  function poolWeekend() {
    if (!poolIspira.weekend) {
      const escape = Object.keys(T42.escape || {}).map(function (k) {
        return { tipo: "escape", chiave: "escape:" + k, escape: Object.assign({ chiave: k }, T42.escape[k]) };
      });
      poolIspira.weekend = localitaFineSettimana().concat(escape);
    }
    return poolIspira.weekend;
  }
  function poolSettimana() {
    if (!poolIspira.settimana) {
      poolIspira.settimana = Object.keys(T42.itinerari || {}).map(function (k) {
        return { tipo: "itinerario", chiave: "itinerario:" + k, itinerario: Object.assign({ chiave: k }, T42.itinerari[k]) };
      });
    }
    return poolIspira.settimana;
  }
  function estraiIspira(durata) {
    const pool = durata === "weekend" ? poolWeekend() : poolSettimana();
    const ultima = ultimaIspira[durata];
    const scelta = pool.length > 1 ? pool.filter(function (p) { return p.chiave !== ultima; }) : pool;
    const p = scelta.length ? scelta[Math.floor(Math.random() * scelta.length)] : null;
    ultimaIspira[durata] = p ? p.chiave : null;
    return p;
  }
  function renderDomandaIspira() {
    corpo.innerHTML =
      '<div class="conc-titolo">Quanto tempo hai?</div>' +
      '<div class="conc-opzioni">' +
        '<button class="conc-opzione" type="button" data-durata="weekend">🧳<span>Un fine settimana</span></button>' +
        '<button class="conc-opzione" type="button" data-durata="settimana">🗺️<span>Più giorni</span></button>' +
      '</div>' +
      '<div class="conc-azioni-step"><button class="conc-indietro" type="button">← Indietro</button></div>';
  }
  function renderPropostaIspira() {
    const p = stato.proposta;
    let html = '<div class="conc-titolo">' + (stato.durata === "weekend" ? "Per un fine settimana" : "Per più giorni") + '</div>';
    if (!p) {
      html += '<div class="conc-vuoto">Nessuna proposta disponibile. Riprova più tardi.</div>';
    } else if (p.tipo === "luogo") {
      const nAlberghi = p.alberghi.length;
      html += '<div class="conc-luogo" data-chiave-ispira="' + esc(p.chiave) + '">' +
          '<div class="conc-luogo-nome">' + esc(p.citta) + '</div>' +
          '<div class="conc-luogo-zona">' + esc(p.regione) + '</div>' +
        '</div>' +
        '<div class="conc-sezione">Ristoranti</div>' +
        '<div class="conc-risultati">' + mescola(p.ristoranti).slice(0, 3).map(function (r) { return schedaConcIndirizzo(r, "ristorante"); }).join("") + '</div>' +
        '<div class="conc-sezione">Alberghi</div>' +
        '<div class="conc-risultati">' + mescola(p.alberghi).slice(0, 3).map(function (h) { return schedaConcIndirizzo(h, "albergo"); }).join("") + '</div>' +
        (nAlberghi > 3 ? '<a class="conc-tutti" href="hotel.html?citta=' + encodeURIComponent(p.citta) + '">Tutti i ' + nAlberghi + ' alberghi a ' + esc(p.citta) + ' →</a>' : '');
    } else if (p.tipo === "escape") {
      html += '<div class="conc-luogo" data-chiave-ispira="' + esc(p.chiave) + '">' +
          '<div class="conc-luogo-nome">Un Escape</div>' +
          '<div class="conc-luogo-zona">' + esc(p.escape.regione || "") + '</div>' +
        '</div>' +
        '<div class="conc-risultati">' + schedaConcEscape(p.escape) + '</div>';
    } else {
      html += '<div class="conc-luogo" data-chiave-ispira="' + esc(p.chiave) + '">' +
          '<div class="conc-luogo-nome">Un itinerario</div>' +
          '<div class="conc-luogo-zona">' + esc(p.itinerario.regione || "") + '</div>' +
        '</div>' +
        '<div class="conc-risultati">' + schedaConcItinerario(p.itinerario) + '</div>';
    }
    html += '<div class="conc-azioni-step conc-azioni-step--ispira">' +
        '<button class="conc-indietro" type="button">← Indietro</button>' +
        (p ? '<button class="conc-avanti conc-altra" type="button">Un\'altra proposta</button>' : '') +
      '</div>';
    corpo.innerHTML = html;
  }

  /* schede del concierge, condivise da «I miei suggerimenti» e «Lasciati ispirare» */
  function schedaConcEscape(es) {
    return '<article class="conc-card">' +
      (es.copertina ? '<img class="conc-card-foto" src="' + esc(cld(es.copertina, 160)) + '" alt="' + esc(es.titolo) + '" loading="lazy" decoding="async">' : '') +
      '<div class="conc-card-testo">' +
        '<div class="conc-card-nome">' + esc(es.titolo) + '</div>' +
        (es.sottotitolo ? '<div class="conc-card-citta">' + esc(es.sottotitolo) + '</div>' : '') +
        '<div class="azioni rist-azioni"><a class="btn btn--pieno" href="escape.html?e=' + encodeURIComponent(es.chiave) + '">Parti →</a></div>' +
      '</div>' +
    '</article>';
  }
  function schedaConcItinerario(it) {
    return '<article class="conc-card">' +
      (it.copertina ? '<img class="conc-card-foto" src="' + esc(cld(it.copertina, 160)) + '" alt="' + esc(it.titolo) + '" loading="lazy" decoding="async">' : '') +
      '<div class="conc-card-testo">' +
        '<div class="conc-card-nome">' + esc(it.titolo) + '</div>' +
        (it.sottotitolo ? '<div class="conc-card-citta">' + esc(it.sottotitolo) + '</div>' : '') +
        '<div class="azioni rist-azioni"><a class="btn btn--pieno" href="itinerario.html?i=' + encodeURIComponent(it.chiave) + '">Vedi l\'itinerario →</a></div>' +
      '</div>' +
    '</article>';
  }
  /* tipo: "ristorante" o "albergo" */
  function schedaConcIndirizzo(r, tipo) {
    const tel = r.tel || r.telefono;
    let btn = "";
    if (tel) btn += '<a class="btn btn--pieno" href="tel:' + esc(tel.replace(/[^\d+]/g, "")) + '">Chiama</a>';
    if (r.mappa) btn += '<a class="btn" href="' + (tipo === "albergo" ? urlMappa(r.mappa, r.lat, r.lng, etichettaHotel(r)) : urlMappaRistorante(r)) + '" target="_blank" rel="noopener">Mappa</a>';
    if (r.web) btn += '<a class="btn" href="' + esc(r.web) + '" target="_blank" rel="noopener">Sito</a>';
    if (tipo === "ristorante") btn += btnDoveDormire(r.citta);
    return '<article class="conc-card"' + (tipo === "ristorante" ? attrCittaRistorante(r) : "") + '>' +
      (r.immagine ? '<img class="conc-card-foto" src="' + esc(cld(r.immagine, 160)) + '" alt="' + esc(r.nome) + '" loading="lazy" decoding="async">' : '') +
      '<div class="conc-card-testo">' +
        '<div class="conc-card-nome">' + esc(r.nome) + '</div>' +
        (r.citta ? '<div class="conc-card-citta">' + esc(r.citta) + '</div>' : '') +
        (btn ? '<div class="azioni rist-azioni">' + btn + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function renderRisultati() {
    const items = suggerimenti();
    const etichettaTipo = stato.tipo === "ristorante" ? "ristorante" : (stato.tipo === "albergo" ? "albergo" : (stato.tipo === "escape" ? "Escape" : "itinerario"));
    let html = '<div class="conc-titolo">I miei suggerimenti</div>';
    if (!items.length) {
      html += '<div class="conc-vuoto">Nessun ' + etichettaTipo +
        ' con questo profilo in ' + esc(stato.regione) + '. Prova un\'altra combinazione.</div>';
    } else if (stato.tipo === "escape") {
      html += '<div class="conc-risultati">' + items.map(schedaConcEscape).join("") + '</div>';
    } else if (stato.tipo === "itinerario") {
      html += '<div class="conc-risultati">' + items.map(schedaConcItinerario).join("") + '</div>';
    } else {
      html += '<div class="conc-risultati">' + items.map(function (r) { return schedaConcIndirizzo(r, stato.tipo); }).join("");
      if (items.totaleReale && items.totaleReale > items.length) {
        html += '<div class="conc-altri">...e altri ' + (items.totaleReale - items.length) + ' risultati</div>';
      }
      html += '</div>';
    }
    html += '<div class="conc-azioni-step"><button class="conc-rifai" type="button">↺ Nuova ricerca</button></div>';
    corpo.innerHTML = html;
    /* «Dove dormire» nei suggerimenti di ristoranti: hotel.js si chiede solo ora
       (se la pagina non l'ha gia') e il bottone si aggiunge alle schede gia'
       mostrate, senza ridisegnarle (l'ordine e' casuale) */
    if (stato.tipo === "ristorante" && items.length && !window.HOTEL) {
      assicuraDati("albergo").then(function () {
        if (stato.step > 3 && stato.tipo === "ristorante") aggiungiDoveDormire(corpo);
      }, function () {});
    }
  }

  function render() {
    aggiornaPassi();
    if (stato.step === 1) renderStep1();
    else if (stato.tipo === "ispira") { if (stato.step === 2) renderDomandaIspira(); else renderPropostaIspira(); }
    else if (stato.step === 2) renderStep2();
    else if (stato.step === 3) renderStep3();
    else renderRisultati();
  }

  function vaiA(step) {
    stato.step = step;
    render();
  }

  function suonaCampanella() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ora = ctx.currentTime;
      // Due armoniche ravvicinate per un timbro cristallino, con decadimento rapido
      [1800, 2700].forEach(function (freq, i) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15 / (i + 1), ora);
        gain.gain.exponentialRampToValueAtTime(0.001, ora + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ora);
        osc.stop(ora + 0.4);
      });
    } catch (e) { /* silenzioso se Web Audio non disponibile */ }
  }

  function apri() {
    suonaCampanella();
    stato = { tipo: null, regione: null, simbolo: null, step: 1 };
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    render();
  }

  function chiudi() {
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  bottone.addEventListener("click", apri);
  const bottoneHome = document.getElementById("cip-apri");
  if (bottoneHome) bottoneHome.addEventListener("click", apri);
  chiudiBtn.addEventListener("click", chiudi);
  overlay.addEventListener("click", function (e) { if (e.target === overlay) chiudi(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) chiudi(); });

  corpo.addEventListener("click", function (e) {
    const opzione = e.target.closest(".conc-opzione");
    if (opzione) {
      if (stato.step === 1 && opzione.dataset.tipo === "ispira") {
        stato.tipo = "ispira"; stato.regione = null; stato.simbolo = null; stato.durata = null; stato.proposta = null;
        vaiA(2);
      } else if (stato.step === 2 && stato.tipo === "ispira" && opzione.dataset.durata) {
        const durata = opzione.dataset.durata;
        stato.durata = durata;
        corpo.innerHTML = '<div class="conc-titolo">Un momento…</div>';
        const servono = durata === "weekend" ? ["ristorante", "albergo", "escape"] : ["itinerario"];
        Promise.all(servono.map(assicuraDati)).then(function () {
          if (stato.tipo !== "ispira" || stato.durata !== durata) return;
          stato.proposta = estraiIspira(durata);
          vaiA(4);
        }).catch(function (err) {
          console.error("[Concierge]", err);
          if (stato.tipo === "ispira" && stato.durata === durata) {
            corpo.innerHTML = '<div class="conc-vuoto">Non riesco a caricare i dati. Riprova più tardi.</div>' +
              '<div class="conc-azioni-step"><button class="conc-indietro" type="button">← Indietro</button></div>';
            stato.step = 3;
          }
        });
      } else if (stato.step === 1) {
        const tipo = opzione.dataset.tipo;
        stato.tipo = tipo;
        stato.regione = null;
        stato.simbolo = null;
        corpo.innerHTML = '<div class="conc-titolo">Un momento…</div>';
        assicuraDati(tipo).then(function () {
          if (stato.tipo === tipo) vaiA(2);
        }).catch(function (err) {
          console.error("[Concierge]", err);
          if (stato.tipo === tipo) {
            corpo.innerHTML = '<div class="conc-vuoto">Non riesco a caricare i dati. Riprova più tardi.</div>' +
              '<div class="conc-azioni-step"><button class="conc-indietro" type="button">← Indietro</button></div>';
          }
        });
      } else if (stato.step === 3) {
        stato.simbolo = opzione.dataset.simbolo;
        vaiA(4);
      }
      return;
    }
    if (e.target.closest(".conc-indietro")) {
      if (stato.tipo === "ispira") vaiA(stato.step > 2 ? 2 : 1);
      else vaiA(Math.max(1, stato.step - 1));
      return;
    }
    if (e.target.closest(".conc-altra")) {
      stato.proposta = estraiIspira(stato.durata);
      renderPropostaIspira();
      const modale = corpo.closest(".conc-modale");
      if (modale) modale.scrollTop = 0;
      return;
    }
    const avanti = e.target.closest(".conc-avanti");
    if (avanti) {
      const selRegione = document.getElementById("conc-regione");
      if (selRegione) stato.regione = selRegione.value;
      console.log("[Concierge] Avanti step 2 → stato.regione =", JSON.stringify(stato.regione));
      if (stato.regione) vaiA((stato.tipo === "itinerario" || stato.tipo === "escape") ? 4 : 3);
      return;
    }
    if (e.target.closest(".conc-rifai")) {
      stato.tipo = null; stato.regione = null; stato.simbolo = null;
      vaiA(1);
    }
  });

  corpo.addEventListener("change", function (e) {
    if (e.target.id === "conc-regione") {
      stato.regione = e.target.value;
      const avanti = document.getElementById("conc-avanti-2");
      if (avanti) avanti.disabled = !stato.regione;
    }
  });
}

