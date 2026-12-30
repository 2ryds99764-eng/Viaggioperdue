/* ===================================================================
   T42 - VIAGGIOPERDUE · ARCHIVIO DEI CONTENUTI
   ===================================================================

   QUESTO È IL FILE DA MODIFICARE PER AGGIORNARE IL SITO, insieme a
   storie.js per le storie lunghe dei luoghi (pagina storia.html).
   Non toccare gli altri file (index.html, categoria.html, stile.css...).

   COME AGGIUNGERE UNA NUOVA SCHEDA
   --------------------------------
   1. Trova qui sotto la categoria giusta (locande, trattorie, luoghi,
      artigiani, vignaioli).
   2. Copia un blocco esistente - tutto ciò che sta tra una graffa
      aperta {  e la graffa chiusa con la virgola  },
   3. Incollalo subito sotto, dentro le parentesi quadre [ ... ].
   4. Cambia i testi tra virgolette. Lascia stare i nomi prima dei due punti
      (titolo, luogo, testo...): quelli servono al sito per riconoscere i dati.
   5. Salva e ricarica il file su Aruba. Fatto.

   ATTENZIONE ALLE VIRGOLETTE
   --------------------------
   Il testo va sempre tra "virgolette doppie".
   Se nel testo ti serve una virgoletta, usa quelle ‘singole’ o «caporali».
   Ogni blocco { } va chiuso con una virgola, tranne eventualmente l'ultimo.

   IL CAMPO "telefono"
   -------------------
   Scrivi il numero senza spazi, con prefisso internazionale, es: "+390532000000".
   Sul sito diventerà un pulsante che avvia la chiamata dal cellulare.
   Se non c'è numero, lascia le virgolette vuote: ""

   IL CAMPO "mappa"
   ----------------
   Incolla l'indirizzo o il nome del luogo, es: "Stadera, Ferrara".
   Diventerà un pulsante che apre le indicazioni stradali.

   IL CAMPO "immagine"
   -------------------
   Scrivi il nome del file foto che hai caricato nella cartella "assets",
   es: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_8781_ouxnzu". Se non hai foto, lascia "".
=================================================================== */

const T42 = {

  /* ---- Testi della pagina iniziale (home) ---- */
  sito: {
    nome: "Viaggioperdue",
    sigla: "T42",
    logo: "logo.svg",          /* logo a colori, usato nel piè di pagina */
    logoBianco: "logo-bianco.svg", /* logo bianco, usato nell'intestazione della home */
    payoff: "",
    introduzione: "Esistono luoghi dove il tempo sembra essersi fermato.\nEsistono persone che sanno fermarsi in questi luoghi.",
    instagram: "https://www.instagram.com/viaggioperdue",   /* ← metti qui l'indirizzo del tuo profilo */

    /* ---- Stile immersivo della home (ispirato a Domitur) ---- */
    hero: "https://res.cloudinary.com/dspgc41gt/image/upload/f_jpg/Hero.jpg_ffkmdy",                   /* grande foto a tutto schermo */
    heroGalleria: [
      "https://res.cloudinary.com/dspgc41gt/image/upload/f_jpg/Hero.jpg_ffkmdy",
      "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_0912_upztqn",
      "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2149_t5w2pl",
      "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_0284_xez9zz",
      "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2216_l8mzo0",
      "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_8639_qxpwco"
    ],
    heroTitolo: "Viaggioperdue",
    heroSotto: "Destinazioni oltre i luoghi comuni."
  },

  /* ---- Il racconto che illustra lo spirito del progetto ----
     Ogni stringa tra virgolette è un paragrafo. Per aggiungerne uno,
     mettilo tra virgolette e chiudilo con una virgola. ---- */
  racconto: {
    titolo: "Appunti di viaggio in Italia",
    occhiello: "Il racconto",
    paragrafi: [
      "C’è un filo che lega questi luoghi: la luce, quella che cambia colore a ogni latitudine, dalle Alpi che toccano il cielo fino al mare che si fa specchio.",
      "Comincia in montagna, quando l’inverno è ancora padrone. Le baite di larice annerito affondano nella neve, i tetti di pietra sostengono coltri bianche, e gli steccati storti tracciano vecchi confini che nessuno ricorda più. Il sole batte forte ma non scalda; il ghiaccio luccica come zucchero. Dentro una di quelle case, sotto travi annerite da anni di fuochi, l’aria profuma di legno e di resina. Un mazzo di protee bianche in un vaso pieno di pigne, le poltrone consumate, i piatti di ceramica appesi al muro: «il freddo scaccia, la fiamma suscita» (Alceo).",
      "E poi una cucina, la concentrazione di chi impiatta. Una mano posa con cura qualcosa di scuro e lucido nel piatto bianco, il brodo dorato, la carta bruciata accanto. La montagna sa nutrire chi la rispetta.",
      "Più in basso, l’Italia si apre come un ventaglio. Urbino in alto, i suoi torrioni di mattoni che bucano il cielo di maggio, i tetti di coppi che digradano verso le colline verdi. Le Marche profumano di fieno e di pietra calda. Le terrazze al crepuscolo, dove una lampada rossa accende il blu cobalto della sera e due bicchieri verdi aspettano. Una bottiglia d’olio, due coperti, il silenzio delle colline che sprofondano nel buio. Cenare così, sospesi tra il giorno e la notte.",
      "A Firenze l’Arno diventa oro liquido. Il ponte si specchia, le finestre si accendono una a una, e in fondo la ruota panoramica gira piano contro l’ultimo rosa del tramonto.",
      "Il giardino esplode di colori che sembrano impossibili: amaranti viola fitti come velluto, una petunia rossa che si intrufola dove non dovrebbe. Più in là un giardino all’italiana con la sua peschiera, i papiri, le ninfee, le siepi scolpite e i putti di pietra che vegliano. E poi i banchi del fioraio in città, le ortensie verdi e bordeaux, le rose rosse, il disordine generoso di chi vende bellezza per mestiere.",
      "Infine il Mediterraneo, con il mare che diventa protagonista assoluto. Portofino con le sue case color pastello strette sull’acqua, le barche all’ancora, la collina di pini che si tuffa nella baia. E il Salento estremo, tra Santa Maria di Leuca e Castro Marina, dove la roccia bianca si spacca e lascia entrare un’acqua color smeraldo, profonda e fredda. I fichi d’India aggrappati alle scogliere, il filo del bucato teso sul nulla, l’orizzonte che si confonde con il cielo.",
      "Una colazione sotto il pergolato, la tovaglia a rose, la gabbia per uccelli arrugginita, i cipressi come sentinelle: la Toscana che non finisce mai di somigliare a un quadro. E una tavola apparecchiata su un balcone, alta sopra il mare di Peschici, dove l’acqua si stende piatta fino a perdersi e l’unica cosa da fare è sedersi e guardare.",
      "Questo è il viaggio: dalla neve al sale, dal legno scuro delle baite alla luce bianca del Mediterraneo. Un paese intero che si lascia attraversare stagione dopo stagione, sempre uguale e sempre diverso, come la luce che lo accende."
    ]
  },

  /* ---- Le storie lunghe dei luoghi (pagina storia.html?s=...) sono in
     storie.js, che aggiunge T42.storie: si modificano lì. ---- */

  /* ===============================================================
     LE SEI CATEGORIE
     L'ordine in cui le scrivi qui è l'ordine in cui appaiono.
     fraseHome (facoltativo): la frase sotto il titolo nella tessera della
     home; senza, la tessera mostra il sottotitolo, che resta quello usato
     nelle altre pagine.
     =============================================================== */
  categorie: [
    {
      id: "locande", titolo: "Camera con vista", sottotitolo: "Dove fermarsi per la notte",
      fraseHome: "Dimore dove l’ospitalità è fatta di piccoli gesti e il paesaggio entra dentro le stanze.",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5181_pp5vga",
      intro: "Aprire le persiane su un panorama inaspettato è uno dei piccoli miracoli del viaggio. Abbiamo scelto le dimore dove l’accoglienza incontra la bellezza: alberghi, rifugi e affacci sospesi, pensati per chi vuole fermarsi davvero - non solo per la notte.",
      manifesto: {
        titolo: "Quali sono le dimore che scegliamo",
        sottotitolo: "L’ospitalità come paesaggio",
        paragrafi: [
          "C’è una differenza sottile, ma determinante, tra un luogo dove dormire e un luogo dove fermarsi. Il primo ti accoglie per la notte; il secondo ti cambia la giornata, e a volte qualcosa di più.",
          "Le dimore che scegliamo non si misurano in stelle. Si misurano in quello che si vede aprendo le persiane al mattino: un giardino silenzioso, un golfo che cambia colore con la luce, un tetto di tegole che racconta secoli di storia. Si misurano nell’attenzione che qualcuno ripone in ogni dettaglio, per farvi stare bene.",
          "Abbiamo scelto alberghi dove l’ospitalità ha il tono di una casa. Rifugi dove il paesaggio entra dentro le stanze. Dimore storiche dove il tempo si è fermato nel modo giusto, perché certe cose non hanno bisogno di essere cambiate.",
          "Sono posti che si raggiungono con intenzione, spesso fuori dai percorsi più battuti. E che si lasciano, di solito, con qualche rimpianto."
        ]
      },
      hotelLink: true
    },
    {
      id: "trattorie", titolo: "Un tavolo per due", sottotitolo: "La cucina come destinazione",
      fraseHome: "Cucine che raccontano un luogo, una stagione, le mani di chi ha scelto di fare le cose a modo suo.",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_6904_n0zj2j",
      intro: "C'è una cucina che vale un viaggio. Non perché si trovi in una guida, ma perché racconta un luogo, una persona, un modo di stare al mondo che altrimenti non avresti incontrato. Abbiamo scelto i tavoli dove la cucina è una destinazione: trattorie, ristoranti e osterie da raggiungere con intenzione, non per caso.",
      manifesto: {
        titolo: "Quali sono i locali che scegliamo",
        sottotitolo: "La cucina come destinazione",
        paragrafi: [
          "C’è un locale che merita un viaggio. Non perché sia famoso, non perché stia su una guida, ma perché racconta qualcosa che non avresti trovato altrove: un territorio, una stagione, le mani di chi ha deciso di fare le cose a modo suo.",
          "I locali che scegliamo non si misurano in coperti. Si misurano in quello che arriva nel piatto: un ingrediente che viene da vicino, una ricetta che qualcuno ha custodito per generazioni, un sapore che rimane dopo che il pranzo è finito. Si misurano nell’attenzione che il cuoco ripone in ogni gesto.",
          "Abbiamo scelto trattorie dove la cucina è ancora un atto di amore. Ristoranti dove lo chef conosce il nome di chi alleva, di chi coltiva, di chi pesca. Osterie dove sedersi a tavola significa conoscere un luogo, non solo consumare un pasto.",
          "E poi ci sono le grandi tavole, che almeno una volta nella vita andrebbero provate, perché sono la memoria di chi ha scritto la storia della grande cucina.",
          "Sono tavoli che si raggiungono con intenzione, spesso fuori dai luoghi comuni. E dai quali, di solito, si riparte con qualcosa in più."
        ]
      },
      guidaLink: true
    },
    {
      id: "luoghi", titolo: "Racconti di viaggio", sottotitolo: "Luoghi da scoprire, non solo da vedere",
      fraseHome: "Luoghi che non si visitano: si attraversano, e ci lasciano qualcosa.",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5236_h4rgus",
      intro: "Certi posti non si visitano: si attraversano, e ci lasciano qualcosa. Un borgo che non è sul GPS, una strada che porta dove non si aspettava, un panorama che toglie le parole. Abbiamo scelto i luoghi che hanno una storia da raccontare, e che cambiano, almeno un po', chi li percorre.",
      manifesto: {
        titolo: "Quali sono i luoghi che scegliamo",
        sottotitolo: "Luoghi da scoprire, non soltanto da vedere",
        paragrafi: [
          "Esiste un luogo che merita un viaggio. Non perché stia su una mappa, non perché lo abbia consigliato qualcuno, ma perché custodisce qualcosa di difficile da spiegare: un’atmosfera, una luce, un silenzio che ha il peso delle cose vere.",
          "I luoghi che scegliamo non si misurano in attrazioni. Si misurano in quello che riescono a restituire: un borgo che racconta secoli in silenzio, una strada che porta dove non ci si aspetta, un paesaggio che elimina le parole e le rende inutili. Si misurano nel tempo che invita a prendersi, per lasciarsi permeare da un luogo.",
          "Abbiamo scelto luoghi dove la bellezza non è esibita. Angoli d’Italia e del mondo che esistono al di là del turismo organizzato, dove ci si sente ospiti, non spettatori di una scenografia.",
          "Sono posti che si raggiungono con intenzione, spesso fuori dai luoghi comuni. E che si lasciano, di solito, con la sensazione di averne capito solo una parte."
        ]
      }
    },
    {
      id: "artigiani", titolo: "Mestieri d'autore", sottotitolo: "La sapienza del fare",
      fraseHome: "Artigiani, agricoltori, pescatori: persone da incontrare, non solo prodotti da acquistare.",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/5_ae6n4v",
      intro: "L’importanza del dettaglio. C’è un sapere che non si trova sui motori di ricerca. Si trova in una bottega, al mercato del pesce al mattino presto, in un campo coltivato con la saggezza di un tempo. Nelle mani di chi ha imparato guardando e poi ha fatto proprio. Abbiamo scelto i mestieri dove l’identità di chi fa è inseparabile da ciò che produce - persone da incontrare, non solo prodotti da acquistare.",
      manifesto: {
        titolo: "Quali sono i mestieri che raccontiamo",
        sottotitolo: "La sapienza del fare",
        paragrafi: [
          "Esistono attività che meritano di essere conosciute. Non perché producano soltanto qualcosa di famoso, non perché i loro prodotti siano esposti nei negozi alla moda, ma perché dietro ogni oggetto, ogni taglio, ogni raccolto c’è una persona che ha scelto di fare le cose con le proprie mani, e di farle per bene.",
          "I mestieri che raccontiamo non si misurano soltanto in fatturato. Si misurano in quello che restituiscono: un capo sartoriale che migliora con il tempo, un formaggio che racconta il pascolo dove è nato, un pesce che arriva dalla barca di chi lo ha pescato all’alba. Si misurano nell’attenzione che qualcuno ripone in ogni gesto, non per stupire, ma perché non sa farlo in altro modo.",
          "Abbiamo scelto artigiani, agricoltori, pescatori, macellai, casari, e chiunque altro faccia qualcosa con la stessa intenzione. Persone dove l’identità di chi fa è inseparabile da ciò che realizza. Dove la qualità è una conseguenza del modo in cui si lavora.",
          "Sono mestieri che si scoprono con intenzione, spesso fuori dai luoghi comuni. E che ricordano, ogni volta, che dietro ogni cosa fatta bene c’è sempre una persona."
        ]
      }
    },
    {
      id: "vignaioli", titolo: "Vignaioli", sottotitolo: "Il vino come memoria di un territorio",
      fraseHome: "Chi fa vino con intenzione, controcorrente, perché certe radici meritano di sopravvivere.",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_7370_c878u6",
      intro: "Il vino racconta ciò che la terra ricorda. Un vitigno antico, un suolo che nessun altro ha, un clima che non si ripete: ogni bottiglia è la memoria di un luogo preciso e di chi ha scelto di custodirlo. Abbiamo scelto i vignaioli che fanno vino con intenzione (controcorrente, spesso in solitudine) perché certe radici, letterali e culturali, meritano di sopravvivere.",
      manifesto: {
        titolo: "Chi sono i vignaioli che scegliamo",
        sottotitolo: "Il vino come memoria di un territorio",
        paragrafi: [
          "Esistono vini che meritano di essere assaggiati. Non perché abbiano ricevuto un punteggio elevato su una guida, non perché siano sulle carte dei ristoranti famosi, ma perché raccontano qualcosa di particolare: un territorio, condizioni climatiche uniche, le mani di chi ha deciso di non cedere alla logica del mercato.",
          "I vignaioli che scegliamo non si misurano in bottiglie prodotte. Si misurano in quello che restituiscono: un vitigno antico che qualcuno ha scelto di salvare dall’estinzione, un suolo che nessun altro ha, un’annata che porta dentro di sé tutto quello che quell’anno ha dato e tolto. Si misurano nell’ostinazione di chi lavora i filari a mano, perché sa che certi gesti non si possono delegare.",
          "Abbiamo scelto chi fa vino con determinazione, controcorrente, spesso in solitudine, quasi sempre lontano dai riflettori. Persone convinte che certe radici, letterali e culturali, meritino di sopravvivere. Che ogni bottiglia sia la memoria di un luogo e di chi lo abita.",
          "Sono vignaioli che si scoprono con intenzione, e che ricordano, ogni volta, che dietro ogni vino fatto bene c’è sempre una persona."
        ]
      }
    },
    {
      id: "hotel-letterari", titolo: "Hotel Letterari", sottotitolo: "Dove le storie hanno avuto origine",
      tessera: "https://res.cloudinary.com/dspgc41gt/image/upload/Palace_Hotel_do_Bussaco_tbyuim",
      intro: "Ci sono alberghi che non si limitano a ospitare chi scrive o chi gira un film, diventano parte della storia stessa. Un romanzo ambientato in un hotel è un film che non è ancora stato girato. Abbiamo scelto i luoghi dove la finzione e la realtà condividono lo stesso indirizzo.",
      manifesto: {
        titolo: "Quali sono gli alberghi che scegliamo",
        sottotitolo: "Dove le storie hanno avuto origine",
        paragrafi: [
          "C'è un hotel che ha scritto la storia prima ancora che qualcuno la raccontasse. Non per fama, non per il numero di stelle, ma perché qualcosa di vero è successo tra quelle pareti: una pagina scritta, una scena girata, un personaggio nato guardando fuori da quella stessa finestra.",
          "Gli alberghi che scegliamo non si misurano in servizi. Si misurano nel margine sottile tra ciò che è stato inventato e ciò che è realmente accaduto lì dentro: uno scrittore che ha trovato il tono giusto solo in quella stanza, un regista che non ha dovuto costruire nulla perché il luogo era già perfetto così com'era.",
          "Abbiamo scelto un sanatorio diventato montagna incantata, un hotel dove un romanzo e un'opera lirica sono nati nello stesso indirizzo, una suite che porta ancora il nome di chi vi trascorse la luna di miele, un resort che è diventato il covo di una spia immaginaria.",
          "Sono luoghi che si visitano con un libro in tasca, o un film già visto. E dai quali, di solito, si torna avendo capito qualcosa in più su come nascono le storie."
        ]
      }
    }
  ],

  /* ===============================================================
     LE SCHEDE, DIVISE PER CATEGORIA
     =============================================================== */
  schede: {

    /* ---------------- LOCANDE ---------------- */
    locande: [
      {
        titolo: "Hotel La Soglina",
        luogo: "Via Carnella 6 · Soglio · Grigioni",
        sommario: "Una terrazza sospesa sulla Val Bregaglia, dove il panorama è già parte del soggiorno.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/w_1600,q_auto,f_auto/v1793774140/IMG_2146_t85mhu.jpg",
        telefono: "+41818221608",
        email: "info@lasoglina.ch",
        web: "http://www.lasoglina.ch",
        mappa: "Via Carnella 6, Soglio, Svizzera",
        lat: 46.3494, lng: 9.5186
      },
      {
        titolo: "Maison La Minervetta",
        luogo: "Via Capo 25 · Sorrento",
        sommario: "Un buen retiro sulla scogliera di Sorrento, dove il mare non smette mai d'incantarti.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5680_aah5th",
        storia: "minervetta",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5189_p6tsfa","https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1315_sdj9f4","https://res.cloudinary.com/dspgc41gt/image/upload/IMG_6169_hfobsi"],
        telefono: "+390818774455",
        email: "info@laminervetta.com",
        web: "https://www.laminervetta.com",
        mappa: "Via Capo 25, Sorrento",
        lat: 40.6293, lng: 14.3661
      },
      {
        titolo: "Porta di Basso - Le camere",
        luogo: "Via Cristoforo Colombo 38 · Peschici",
        sommario: "Camere sparse nel borgo di Peschici, con il mare davanti e un silenzio che isola.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798567704/IMG_6947_mi3pak.jpg",
        storia: "rosmarino",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/v1798567712/IMG_6829_woyxhr.jpg","https://res.cloudinary.com/dspgc41gt/image/upload/v1798568353/IMG_6861_gxqjwo.jpg"],
        telefono: "+393490516527",
        email: "ristoranteportadibasso@gmail.com",
        web: "https://portadibasso.com/",
        mappa: "Via Cristoforo Colombo 38, Peschici",
        lat: 41.9494, lng: 16.0130
      },
      {
        titolo: "Hotellerie de Mascognaz",
        luogo: "Mascognaz · Champoluc (AO)",
        sommario: "Un villaggio Walser sopra Champoluc, dove la sera il silenzio è assoluto.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798641615/IMG_8659_zfq8ay.jpg",
        storia: "rascard",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/v1798641681/IMG_8649_clmbgh.jpg","https://res.cloudinary.com/dspgc41gt/image/upload/v1798641713/IMG_8660_cxlsnc.jpg"],
        telefono: "+393387295708",
        email: "info@hotelleriedemascognaz.com",
        web: "https://www.hotelleriedemascognaz.com",
        mappa: "Via Dondeynaz 12, Ayas",
        lat: 45.8308, lng: 7.7249
      }
    ],

    /* ---------------- TRATTORIE ---------------- */
    trattorie: [
      {
        titolo: "Poliform Cafè",
        luogo: "Piazza della Scala 5 · Milano",
        sommario: "Nel cuore di Milano, una cucina diretta e luminosa: l’ingrediente protagonista, il pranzo come arte della leggerezza.",
        testo: "In Piazza della Scala, il Poliform Cafè porta in tavola la cucina di Mario Iannone (formazione napoletana, l’Accademia di Niko Romito e otto anni accanto a Michele a Rovello) e la pasticceria di Piera Gandolfo. Una cucina comprensibile e leggera, dove l’ingrediente è il vero protagonista e ogni gesto custodisce la stessa cura.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1620_amjout",
        telefono: "+39 331 1958361",
        email: "",
        web: "",
        mappa: "Poliform Cafè, Piazza della Scala 5, Milano",
        lat: 45.4670, lng: 9.1895,   /* coordinate approssimative - correggi con precisione */
        storia: "poliform",
        galleria: []
      },
      {
        titolo: "Trattoria Campanini",
        luogo: "Madonna dei Prati · Busseto (PR)",
        sommario: "Da oltre un secolo, di fronte al santuario, la memoria corale della Bassa: torta fritta e culatello.",
        testo: "Imboccata la strada per Madonna dei Prati cambia il mondo: campi curati, case coloniche, lunghi filari, silenzio. Di fronte al santuario dove un giovane Verdi suonava l’organo, da oltre cent’anni sta la trattoria della famiglia Campanini. I salumi sono il cuore della casa (culatelli grandi e marezzati, stagionati fino a 32 e 42 mesi) e il lunedì sera resta la tradizione della torta fritta.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_4381_u74xvg",
        telefono: "+390524925 69",
        email: "campanini@culatelloandwine.com",
        web: "https://campanini.culatelloandwine.it",
        mappa: "Trattoria Campanini, Via Roncole Verdi 136, Madonna dei Prati, Busseto",
        lat: 44.9710, lng: 10.1340,   /* coordinate approssimative - correggi con precisione */
        storia: "campanini",          /* ← collega la pagina storia.html?s=campanini */
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_4390_gqidie",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_4382_dfqlyr",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_4391_hztewm",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_0428_tywxl6"
        ]
      },
      {
        titolo: "Stadera - Gastronomia Contemporanea",
        luogo: "Largo della Crocetta 1 · Milano",
        sommario: "Sembra una gastronomia di quartiere. È, invece, grande cucina.",
        testo: "Un’occhiata distratta potrebbe ingannare. Ma se cedete alla curiosità di soffermarvi, scoprirete un locale dove si servono piatti di grande cucina. Aldo Ritrovato e Laura hanno realizzato il sogno che a lungo custodivano in un cassetto.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_8781_ouxnzu",
        telefono: "",
        mappa: "Largo della Crocetta 1, Milano",
        lat: 45.4566, lng: 9.1878
      },
      {
        titolo: "Manifattura Alimentare",
        luogo: "Ferrara",
        sommario: "Cucina del territorio, nel cuore di Ferrara.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2487_x5bdzv",
        telefono: "",
        web: "http://www.manifatturaalimentare.it",
        mappa: "Ferrara",
        lat: 44.8381, lng: 11.6198
      },
      {
        titolo: "In Riva a Numana",
        luogo: "Via Flaminia 109 · Numana · Riviera del Conero",
        sommario: "Dove il Conero incontra il mare, una cucina che sceglie ogni mattina quello che porterà in tavola.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/RIVA_Restaurant_Sett_24.jpg_ifpzgv",
        storia: "vista",
        telefono: "+390719720967",
        email: "info@vistanumana.it",
        web: "https://www.rivanumana.it",
        mappa: "Via Flaminia 109, Numana, Ancona",
        lat: 43.5025, lng: 13.6289,
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/Chef.jpg_mim2sg","https://res.cloudinary.com/dspgc41gt/image/upload/Bagna_Cruda.jpg_xcer0y","https://res.cloudinary.com/dspgc41gt/image/upload/Pithivier.jpg_e0z7q1"]
      },
      {
        titolo: "Da Gustin",
        luogo: "Bargni di Serrungarina · Marche",
        sommario: "Una bottega degli anni Quaranta diventata osteria, nel cuore del Montefeltro.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_3757_kxkhuw",
        web: "https://www.dagustin.it",
        telefono: "+390721891517",
        mappa: "Via Castello 27, Bargni di Serrungarina, Pesaro Urbino",
        lat: 43.6891, lng: 12.8734,
        storia: "dagustin",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/IMG_3766_qfwws0","https://res.cloudinary.com/dspgc41gt/image/upload/IMG_3781_vofs7d","https://res.cloudinary.com/dspgc41gt/image/upload/IMG_4657_urt9bj","https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2720_dlg8dn"]
      },
      {
        titolo: "La Pergola",
        luogo: "Via Magna Grecia 50 · Capaccio Paestum",
        sommario: "A pochi passi dai templi dorici, una cucina fedele al Cilento e al mare.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Dehor_zktbye",
        storia: "lapergola",
        telefono: "+390828723377",
        email: "info@lapergolapaestum.it",
        web: "https://www.lapergolapaestum.it",
        mappa: "Via Magna Grecia 50, Capaccio Salerno",
        lat: 40.4570, lng: 15.0119,
        outdoor: true
      },
      {
        titolo: "La Caravella",
        luogo: "Amalfi, Campania",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5288_rillry",
        sommario: "Dal 1959, la pasta più antica del mondo e il dolce che un Nobel battezzò \"il Sole nel Piatto\".",
        testo: "In Piazza dei Dogi, la famiglia Dipino porta avanti dal 1959 un ristorante che è anche un piccolo museo di ceramiche e vetri veneziani. In cucina, gli 'Ndunderi premiati nel 2003 con il Sole di Veronelli e il soufflé al limone nato per errore, battezzato da Salvatore Quasimodo Il Sole nel Piatto.",
        telefono: "+39 089 871029",
        mappa: "Via Matteo Camera 12, Amalfi, SA",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1996_atnmb6",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5288_rillry",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5291_fnb5wy"
        ],
        storia: "caravella"
      },
      {
        titolo: "La Rosa Bianca",
        luogo: "Aquara, Campania",
        sommario: "Capre libere al pascolo, un orto della fertilità, il grano antico degli Alburni: la cucina di una custode della biodiversità.",
        testo: "A pochi passi dal cuore degli Alburni, Bianca Mucciolo porta avanti un ristorante che è prima di tutto un presidio di biodiversità: capre lasciate libere di scegliere cosa brucare, un orto biodinamico oggetto di studio universitario, grani antichi macinati a pietra. Membro dell'Alleanza dei Cuochi Slow Food, preferisce definirsi custode più che chef.",
        telefono: "+39 366 3426062",
        mappa: "Località Piano, Aquara, SA",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1974_ccofwm",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1967_pzc5it",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1977_zxd2of",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1971_zmbgep",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1979_rvmlfp"
        ],
        storia: "rosabianca"
      },
      {
        titolo: "Le Grotticelle",
        luogo: "Caggiano, Campania",
        sommario: "Una pizzeria nata in un antico carcere di guerra, dove il forno è scavato nella roccia e la materia prima è un'ossessione quotidiana.",
        testo: "Nel Castello di Caggiano, Angelo Rumolo porta avanti la pizzeria di famiglia in un forno scavato nella roccia, tra mozzarella e salumi scelti con rigore, formaggi del caseificio di famiglia e una fermentazione che cambia ogni giorno con il tempo. Ogni venerdì, la Gustazione trasforma il cortile in un aperitivo cucinato dal vivo.",
        telefono: "+39 0975 1966171",
        mappa: "Grotticelle 1, Caggiano, SA",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_0958_itjyzy",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1949_dktkxj",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1957_vi8woa",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1958_vpow4p",
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1951_sp7xim"
        ],
        storia: "grotticelle"
      },
      {
        titolo: "Danì Maison",
        luogo: "Via Montetignuso 4 · Ischia (NA)",
        sommario: "La casa di famiglia di Nino Di Costanzo, due stelle Michelin tra le colline di Ischia, sedici coperti e una cucina che lascia parlare la materia prima.",
        testo: "La casa ha duecento anni, volte basse, appena centocinquanta metri quadrati. Era del nonno di Nino; ci è nato suo padre Sabato. Nino Di Costanzo l'ha trasformata senza tradirla: sei tavoli, sedici coperti, e la cucina a vista per chi ha voglia di guardare da vicino cosa succede ai fornelli.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/dgt01619_oni8ep",
        telefono: "+39 081 993190",
        email: "",
        web: "https://danimaison.it/it/",
        mappa: "Via Montetignuso 4, Ischia, NA",
        lat: 40.7484, lng: 13.9411,   /* coordinate approssimative - correggi con precisione */
        storia: "dani-maison",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/dgt01608_qd4usf",
          "https://res.cloudinary.com/dspgc41gt/image/upload/dgt01629_kfpzml",
          "https://res.cloudinary.com/dspgc41gt/image/upload/dani-maison-salumeria-interni3_thnvkg",
          "https://res.cloudinary.com/dspgc41gt/image/upload/chef-nino-di-costanzo-5_yzik0j"
        ]
      },
      {
        titolo: "Umberto a Mare",
        luogo: "Via Soccorso 8 · Forio d'Ischia (NA)",
        sommario: "Undici camere incastonate nel promontorio del Soccorso, stella Michelin dal novembre 2025, terrazza famosa per il raggio verde al tramonto.",
        testo: "Ci sono luoghi che nascono due volte: la prima nello sguardo di chi riesce a immaginarli, la seconda nella fatica di chi trova il coraggio di costruirli. Agli inizi del Novecento i nonni della famiglia Regine comprarono questo lembo di terra per cinquecento lire, quando costruire così vicino all'acqua sembrava, a tutti gli altri, una follia.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/umberto-rotazione-1_kebvl0",
        telefono: "+39081997171",
        email: "",
        web: "https://www.umbertoamare.it/",
        mappa: "Via Soccorso 8, Forio d'Ischia, NA",
        lat: 40.7333, lng: 13.8564,   /* coordinate approssimative - correggi con precisione */
        storia: "umberto-a-mare",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/umberto-galleria-1_hhfdmh",
          "https://res.cloudinary.com/dspgc41gt/image/upload/umberto-galleria-2_imxocx",
          "https://res.cloudinary.com/dspgc41gt/image/upload/umberto-galleria-3_rgy2pq",
          "https://res.cloudinary.com/dspgc41gt/image/upload/umberto-galleria-4_hww8h8"
        ]
      },
      {
        titolo: "Origini – Da Peppina di Renato",
        luogo: "Via Montecorvo 114 · Forio (NA)",
        sommario: "Una trattoria in un casolare di tufo, cucina contadina ischitana e coniglio all'ischitana, oggi guidata da Marco Misceo.",
        testo: "Il tufo mantiene il fresco come una spugna vecchia di secoli. Il casolare non si limita ad accoglierti: ti riconosce. Peppina Morgera, nonna di Renato D'Ambra, cucinava come si viveva; oggi Marco Misceo, arrivato dal gruppo di Niko Romito al Bulgari, ne continua la strada con una mano più precisa.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/954f55aa-45fa-4398-9abe-0f429ce66afe_kj69w4",
        telefono: "+39 340 843 7958",
        email: "",
        web: "",
        mappa: "Via Montecorvo 114, Forio, NA",
        lat: 40.7378, lng: 13.8511,   /* coordinate approssimative - correggi con precisione */
        storia: "origini-da-peppina",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_3778_lvpvrt",
          "https://res.cloudinary.com/dspgc41gt/image/upload/origini_peppinadirenato_30marzo2026-0059_csd1kb"
        ]
      },
      {
        titolo: "Porta di Basso",
        luogo: "Via Cristoforo Colombo 38 · Peschici",
        sommario: "La tavola di Domenico Cilenti, con la sala che si apre sul mare del Gargano.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798568024/IMG_6905_gh790q.jpg",
        storia: "portadibasso",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/v1798566833/IMG_6909_toz5s5.jpg","https://res.cloudinary.com/dspgc41gt/image/upload/v1798567715/IMG_6931_tduvoz.jpg"],
        telefono: "+390884355167",
        email: "ristoranteportadibasso@gmail.com",
        web: "https://portadibasso.com/",
        mappa: "Via Cristoforo Colombo 38, Peschici",
        lat: 41.9494, lng: 16.0130
      }
    ],

    /* ---------------- LUOGHI ---------------- */
    luoghi: [
      {
        titolo: "Costiera Amalfitana",
        luogo: "Campania",
        sommario: "Dove la luce ha un peso, e il tempo scorre lentamente.",
        storia: "costiera",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5236_h4rgus",
        mappa: "Costiera Amalfitana",
        lat: 40.634, lng: 14.602
      },
      {
        titolo: "Il Bernina Express",
        luogo: "Svizzera · Italia",
        sommario: "Il treno più cinematografico d’Europa, fotogramma dopo fotogramma.",
        storia: "bernina",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Bernina_Express_xzhwsr",
        mappa: "Bernina Pass, Svizzera",
        lat: 46.4108, lng: 10.0203
      },
      {
        titolo: "Soglio",
        luogo: "Val Bregaglia · Grigioni",
        sommario: "Un borgo fuori dal tempo, dove la luce ha la qualità di un quadro.",
        storia: "soglio",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5354_aylm7n",
        mappa: "Soglio, Val Bregaglia",
        lat: 46.3494, lng: 9.5186
      },
      {
        titolo: "Ottati",
        luogo: "Campania",
        sommario: "Un piccolo fico bianco, un secolo di dispute etimologiche, e una lettera che arrivò fino a Vienna.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/0658397e-e17b-4816-aa19-938d0984fde9_j9op5y",
        mappa: "Via 24 Maggio 53, Ottati, SA",
        lat: 40.4628389, lng: 15.3151306,
        storia: "ficobianco"
      },
      {
        titolo: "Sicilia",
        luogo: "Sicilia",
        sommario: "Tre antiche valli arabe, un'isola sola: un'introduzione a quattro itinerari diversi, dalle saline alla Valle dei Templi, da Palermo all'Etna.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2389_xdtsqw",
        storia: "siciliaintro"
      }
    ],

    /* ---------------- ARTIGIANI ---------------- */
    artigiani: [
      {
        titolo: "Giorgio Paponi",
        luogo: "Via Fermana Sud 401/B · Montegranaro (FM)",
        sommario: "L\'eleganza che si costruisce a mano, un punto alla volta.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5771_bsqkns",
        storia: "paponi",
        telefono: "+390734889468",
        mappa: "Via Fermana Sud 401/B, Montegranaro, Fermo",
        lat: 43.2347, lng: 13.6278
      },
      {
        titolo: "Bottega Ghianda",
        luogo: "Giussano · Brianza",
        sommario: "Due secoli di sapienza ebanistica, nel cuore della Brianza.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/a_-90/IMG_1788_mftxg6",
        storia: "ghianda",
        web: "https://bottegaghianda.com/it",
        mappa: "Giussano, Monza e Brianza",
        lat: 45.6964, lng: 9.2205
      },
      {
        titolo: "Viadamez",
        luogo: "Strada S. Giovanni 4 · Poschiavo · Valposchiavo",
        sommario: "Due amiche, due mestieri, una via di mezzo - nel cuore della Valposchiavo.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/1_vmrtqa",
        storia: "viadamez",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/5_ae6n4v","https://res.cloudinary.com/dspgc41gt/image/upload/3_qdr7qw","https://res.cloudinary.com/dspgc41gt/image/upload/2_omkqpg"],
        telefono: "+41788800671",
        web: "http://www.viadamez.ch",
        mappa: "Strada S. Giovanni 4, Poschiavo, Svizzera",
        lat: 46.3225, lng: 10.0694
      },
      {
        titolo: "Molini del Ponte",
        luogo: "Via Parini 29 · Castelvetrano (TP)",
        sommario: "Il mugnaio che ha riportato in vita i grani dimenticati di Sicilia, macinandoli a pietra come si faceva un secolo fa.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/EA050B3B-E0DA-4344-8AB8-7467780EDAE6_v7on1u",
        storia: "molinidelponte",
        telefono: "+390924904162",
        web: "https://www.molinidelponte.it",
        mappa: "Via Parini 29, Castelvetrano, Trapani",
        lat: 37.6167, lng: 12.8333
      },
      {
        titolo: "Rocco Petrunti",
        luogo: "Via Giovanni Antonio Colozza 13 · Frosolone (IS)",
        sommario: "L'ultima bottega di coltellinai nel paese che ha inventato la lama, tramandata da una famiglia dal 1800.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_8988_u8j3nn",
        telefono: "+390874890660",
        web: "https://www.roccopetrunti.it",
        mappa: "Via Giovanni Antonio Colozza 13, Frosolone, Isernia",
        lat: 41.600, lng: 14.450
      },
      {
        titolo: "Caseificio Fonte Luna",
        luogo: "Località Sterparo · Vastogirardi (IS)",
        sommario: "Caciocavalli e manteche lavorati a mano a 1200 metri di quota, con il latte delle vacche al pascolo dell'Alto Molise.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_8935_xkvgbw",
        telefono: "+390865836136",
        web: "https://www.caseificiofonteluna.it",
        mappa: "Località Sterparo, Vastogirardi, Isernia",
        lat: 41.7736, lng: 14.2594
      },
      {
        titolo: "Panificio Boccia",
        luogo: "Via Giovanni da Procida 45 · Ischia Ponte (NA)",
        sommario: "Il forno che sforna il pane dell'isola dal 1938, a cinquanta metri dal Castello Aragonese, tramandato per quattro generazioni.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/46B083EC-5A10-4186-A143-4AB7494B482D_ie5bbe",
        telefono: "+390819823887",
        mappa: "Via Giovanni da Procida 45, Ischia Ponte, Napoli",
        lat: 40.7333, lng: 13.9564
      },
      {
        titolo: "Apicoltura 'E Maist - Franco Conte",
        luogo: "Via Cirillo 22 · Barano d'Ischia (NA)",
        sommario: "Miele di macchia mediterranea raccolto seguendo le fioriture del suolo vulcanico, primo posto nazionale alle Tre Gocce d'Oro 2024.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_5139_f1b9og",
        telefono: "+393391443682",
        web: "https://www.ischiamielemaist.it",
        mappa: "Via Cirillo 22, Barano d'Ischia, Napoli",
        lat: 40.7156, lng: 13.9294
      }
    ],

    /* ---------------- VIGNAIOLI ---------------- */
    vignaioli: [
      {
        titolo: "Maria Pia Castelli",
        luogo: "Monte Urano (FM) · Marche",
        sommario: "Il vino delle mani sapienti: una famiglia, una terra fra le colline picene e il mare, e vini che raccontano la verità del suolo.",
        testo: "Dove le colline del Piceno si piegano dolci verso il mare, Erasmo Castelli piantò nel 1999 non solo viti, ma un’eredità - quella che porta il nome di sua figlia, Maria Pia. Oggi Maria Pia ed Enrico custodiscono quel sogno fra tradizione e innovazione, e firmano vini riconosciuti come una delle voci più sincere del Piceno. Tra questi, Stella Flora: poche, preziose bottiglie nate per amore.",
        immagine: "assets/castelli-copertina.jpg",
        telefono: "+39 0734 841774",
        email: "info@mariapiacastelli.it",
        web: "https://www.mariapiacastelli.it",
        mappa: "Azienda Agricola Maria Pia Castelli, Contrada Sant'Isidoro 22, Monte Urano FM",
        lat: 43.1820, lng: 13.6790,   /* Monte Urano (FM) - approssimative, da affinare */
        storia: "castelli",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Il Monte dei Ragni",
        luogo: "Marega di Fumane (VR) · Valpolicella",
        sommario: "Una collina magra in Valpolicella, cinque generazioni e l’intuizione di Santo Ragno: la terra che non regala nulla restituisce il meglio nel bicchiere.",
        testo: "Sul crinale che sale da Bure fino a Mazzurega, all’inizio del Novecento Santo Ragno capì che quella collina povera e sassosa, proprio perché magra, era fatta per la vite. Tra i filari piantò olivi e ciliegi, perché una collina deve dare gioia anche prima della vendemmia. Oggi, cinque generazioni dopo, Zeno Zignoli cura quei pochi ettari come un giardino: ne nascono Amarone, Recioto, Valpolicella Superiore, un bianco affinato in anfora e un olio pregiato.",
        immagine: "assets/ragni-copertina.jpg",
        telefono: "+39 045 6801600",
        cellulare: "+39 339 3428360",
        email: "info@montedeiragni.com",
        web: "https://www.montedeiragni.com",
        mappa: "Azienda Agricola Monte dei Ragni, Località Marega 3, Fumane VR",
        lat: 45.5360, lng: 10.8840,   /* Fumane (VR) - approssimativa, da affinare */
        storia: "ragni",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Comm. G. B. Burlotto",
        luogo: "Verduno (CN) · Langhe",
        sommario: "Le mani di Verduno: cinque generazioni nel cuore del Barolo, e una cocciutaggine che ha salvato un’uva, il Pelaverga.",
        testo: "A Verduno, comune storico del Barolo, la famiglia Burlotto coltiva da centosettant’anni la stessa idea di vino: sobrio, fedele alla terra e ai vitigni che lo generano. Dal 1850 di Giovan Battista fino a Marina, Giuseppe e ai figli Fabio e Cristina, è la storia di cinque generazioni, e di chi, con ostinazione, ha salvato dall’oblio il Verduno Pelaverga, luminoso e leggero. Le mani sono cambiate. Lo sguardo, no.",
        immagine: "assets/burlotto-copertina.jpg",
        telefono: "+39 0172 470122",
        email: "burlotto@burlotto.com",
        web: "https://www.burlotto.com",
        mappa: "Azienda Vitivinicola Comm. G. B. Burlotto, Via Vittorio Emanuele II 28, Verduno CN",
        lat: 44.6480, lng: 7.9760,   /* Verduno (CN) - approssimativa, da affinare */
        storia: "burlotto",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Tenute Dettori",
        luogo: "Sennori (SS) · Romangia, Sardegna",
        sommario: "Vignaioli e artigiani del vino e della terra. Solo uva, fermentata nel cemento e lasciata decantare: ogni bottiglia è diversa, ogni bottiglia è numerata.",
        testo: "A Sennori, in Romangia, i Dettori fanno il vino come un atto di fedeltà alla loro terra. Nelle vasche di cemento, senza piede di partenza, l’uva diventa vino senza che vi si aggiunga nient’altro: non filtrato, non chiarificato, stabilizzato per sola decantazione, affinato dai dieci ai sessanta mesi. Biodinamica certificata dal 2003, quando erano l’unica cantina sarda a Critical Wine, su invito di Luigi Veronelli. La loro idea sta in una frase: «sono ciò che sono, e non ciò che vuoi che siano».",
        immagine: "assets/dettori-copertina.jpg",
        telefono: "+39 079 515511",
        email: "",
        web: "",
        mappa: "Tenute Dettori, Strada Provinciale 29 km 10, Sennori SS",
        lat: 40.7890, lng: 8.5900,   /* Sennori (SS) - approssimativa, da affinare */
        storia: "dettori",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Azienda Agricola Zidarich",
        luogo: "Prepotto (TS) · Carso triestino",
        sommario: "Pietra e radici: sul Carso, dove la terra è poca e rossa, una cantina scavata nella roccia e i vini autoctoni di una volta - Vitovska, Terrano, Malvasia.",
        testo: "A Prepotto, nel cuore del Carso triestino, Benjamin Zidarich coltiva dal 1988 un’idea ostinata: che da quella pietra inospitale si possa ancora tirare fuori il verde. La cantina, inaugurata nel 2009, è scolpita nella roccia - venti metri di profondità, una piccola cattedrale dove il vino dorme al fresco. Nelle botti maturano i vini di una volta: la Vitovska soprattutto, e poi Malvasia, Prulke, Terrano. «Vita e lavoro, qui, sono la stessa cosa».",
        immagine: "assets/zidarich-copertina.jpg",
        telefono: "+39 040 201223",
        email: "info@zidarich.it",
        web: "https://www.zidarich.it",
        mappa: "Azienda Agricola Zidarich, Località Prepotto 23, Duino Aurisina TS",
        lat: 45.7570, lng: 13.6160,   /* Prepotto / Carso (TS) - approssimativa, da affinare */
        storia: "zidarich",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Marco De Bartoli",
        luogo: "Contrada Samperi · Marsala (TP), Sicilia",
        sommario: "Il custode del Marsala vero e del passito di Pantelleria: due isole, il Grillo e lo Zibibbo, una sola idea di vino come verità del territorio.",
        testo: "Nel baglio di famiglia in contrada Samperi, a Marsala, Marco De Bartoli ha ridato dignità a un vino che il mercato aveva svilito, riportandolo alle sue radici: il Vecchio Samperi, non fortificato, affinato col metodo perpetuo dal Grillo di Sicilia. Di là dal mare, a Pantelleria, la seconda anima - il Bukkuram, passito di Zibibbo del cru pantesco. Oggi la sua opera continua con i figli Renato, Sebastiano e Giuseppina, fedeli alla stessa intransigenza.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2942_hjprfj",
        telefono: "+39 0923 962093",
        email: "info@marcodebartoli.com",
        web: "https://www.marcodebartoli.com",
        mappa: "Marco De Bartoli, Contrada Samperi, Marsala TP",
        lat: 37.7670, lng: 12.4690,   /* Marsala (TP) - approssimativa, da affinare */
        storia: "debartoli",
        galleria: []
      },
      {
        titolo: "Damijan Podversič",
        luogo: "Gorizia (GO) · Collio",
        sommario: "Sul confine, la ponca e il tempo: macerazioni lunghe e attese pazienti per vini che sono lo specchio della vigna.",
        testo: "A Gorizia, sul confine, Damijan Podversič fa vino ascoltando la natura - i suoi colori, i profumi, i cicli. Tutto comincia dalla ponca, la terra di marna e arenaria che dona mineralità, e dai vitigni del territorio: Ribolla Gialla, Malvasia, Friulano. In cantina comanda il tempo: la macerazione che firma il vino, poi tre anni nel legno e uno in bottiglia. «Mi sento fortunato: ho raggiunto i sogni di quando ero bambino».",
        immagine: "assets/damijan-copertina.jpg",
        telefono: "+39 0481 78217",
        email: "",
        web: "https://www.damijanpodversic.com",
        mappa: "Damijan Podversič, Via degli Eroi 33, Gorizia GO",
        lat: 45.9490, lng: 13.6210,   /* Gorizia (GO) - approssimativa, da affinare */
        storia: "damijan",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Luigi Tecce",
        luogo: "Paternopoli (AV) · Irpinia",
        sommario: "Un poeta del vino in Irpinia: piante secolari a raggiera, niente chimica, e Taurasi di grande energia dai nomi letterari.",
        testo: "A Paternopoli, nel cuore della DOCG Taurasi, Luigi Tecce, quarta generazione di viticoltori, ha preso le redini nel 1997, scegliendo la via più difficile: niente chimica né macchine, ma la sensibilità dei nonni. Cinque ettari esposti a sud, fra i 500 e i 600 metri, con un nucleo di piante secolari allevate a raggiera avellinese. Controcorrente per natura, mette la sua anima letteraria nei vini: il T’Aglianico Satyricon, i Taurasi Poliphemo e Puro Sangue.",
        immagine: "assets/tecce-copertina.jpg",
        telefono: "+39 0827 71375",
        email: "",
        web: "",
        mappa: "Azienda Agricola Luigi Tecce, Via Trinità 6, Paternopoli AV",
        lat: 40.9760, lng: 15.0330,   /* Paternopoli (AV) - approssimativa, da affinare */
        storia: "tecce",
      prestoOnline: true,
        galleria: []
      },
      {
        titolo: "Pietre Levate",
        luogo: "Ottati (SA) · Cilento, Monti Alburni",
        sommario: "Nel cuore del Cilento, un vino nato per amore: 528 bottiglie di Aglianico, vinificate in anfora di terracotta. Per pochi, per scelta.",
        testo: "Ad Ottati, nella Valle del Fasanella alle pendici dei Monti Alburni (cuore del Parco Nazionale del Cilento, patrimonio Unesco), nasce il Pietre Levate: un omaggio alla generazione che ha preceduto e un segno di resistenza allo spopolamento della terra. Circa mille piante di Aglianico, vinificate in anfora di terracotta, per sole 528 bottiglie numerate ogni anno. Certificazione biologica dal 2021. Un vino che, per scelta, non cerca i numeri.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/PietreLevate_copertina_mubzk6",
        telefono: "+39 380 2835759",
        email: "info@pietrelevate.it",
        web: "",
        mappa: "Azienda Agricola Pietre Levate, Località Bocito, Ottati SA",
        lat: 40.3760, lng: 15.2480,   /* Ottati (SA) - approssimativa, da affinare */
        storia: "pietrelevate",
        galleria: ["https://res.cloudinary.com/dspgc41gt/image/upload/PietreLevate_pietre_f0tqoq","https://res.cloudinary.com/dspgc41gt/image/upload/PietreLevate_campagna_jxlbch","https://res.cloudinary.com/dspgc41gt/image/upload/PietreLevate_vigna_ihmul7"]
      },
      {
        titolo: "Federico Graziani",
        luogo: "Contrada Feudo di Mezzo, Passopisciaro · Castiglione di Sicilia (CT)",
        sommario: "Da miglior sommelier d'Italia a vignaiolo per caso: un vigneto centenario salvato da un espianto, davanti a una granita.",
        testo: "Miglior Sommelier d'Italia nel 1998, a soli ventitré anni, Federico Graziani ha lavorato al fianco di alcuni dei più grandi chef italiani prima di innamorarsi, quasi per caso, dell'Etna. Nel 2008, in Contrada Feudo di Mezzo, salvò da un espianto imminente mezzo ettaro di viti centenarie - oggi ne coltiva sette, tutte ad alberello, per quattro etichette che portano nomi come Profumo di Vulcano e Mareneve, un ossimoro fra il fuoco del vulcano e la neve che lo ricopre d'inverno.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_2579_sxm20j",
        telefono: "",
        email: "",
        web: "https://fedegraziani.it",
        mappa: "Contrada Feudo di Mezzo, Passopisciaro, Castiglione di Sicilia, CT",
        lat: 37.8670, lng: 15.0330,
        storia: "fedegraziani"
      }
    ],

    /* ---------------- HOTEL LETTERARI ---------------- */
    "hotel-letterari": [
      {
        titolo: "Berghotel Schatzalp",
        luogo: "Promenade 63 · Davos Platz (GR)",
        sommario: "L'ex sanatorio di lusso che ispirò 'La Montagna Incantata' di Thomas Mann, che lo cita per nome nel suo romanzo del 1924.",
        testo: "Aperto nel 1900 in stile Art Nouveau, lo Schatzalp curava chi poteva permettersi di ammalarsi con eleganza. Thomas Mann vi salì spesso mentre la moglie era paziente in un sanatorio vicino, e da quei soggiorni nacque il romanzo che gli valse parte della fama del Nobel.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Schatzalp_Davos_ujqewx",
        telefono: "+41 81 415 51 51",
        email: "",
        web: "https://www.schatzalp.ch",
        mappa: "Promenade 63, Davos Platz, GR",
        lat: 46.80111, lng: 9.81389,
        storia: "schatzalp",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/Schatzalp_Davos_ujqewx"
        ]
      },
      {
        titolo: "Grand Hôtel des Trois Couronnes",
        luogo: "Rue d'Italie 49 · Vevey (VD)",
        sommario: "Nel 1878 Henry James vi ambientò 'Daisy Miller', nominandolo per nome nella novella; quasi un secolo dopo, il film omonimo fu girato nello stesso hotel.",
        testo: "Costruito nel 1842 sulle rovine di un castello trecentesco, il Trois Couronnes ha ospitato zar e compositori. Charles Gounod vi compose parte del suo Faust, nella Vevey che sarebbe poi diventata la casa di Chaplin, ma è a Henry James che l'hotel deve la sua pagina più celebre.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Vevey_-_Hôtel_des_Trois_Couronnes_vu_du_Léman_-_2022-09-12_-_02_az80p7",
        telefono: "+41 21 923 32 00",
        email: "info@hoteltroiscouronnes.ch",
        web: "https://www.hoteltroiscouronnes.ch/",
        mappa: "Rue d'Italie 49, Vevey, VD",
        lat: 46.4583, lng: 6.8480,
        storia: "trois-couronnes",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/Vevey_-_Hôtel_des_Trois_Couronnes_vu_du_Léman_-_2022-09-12_-_02_az80p7"
        ]
      },
      {
        titolo: "The Grand Hotel",
        luogo: "Seafront · Torquay (GB)",
        sommario: "Agatha Christie trascorse qui la sua notte di nozze nel 1914, due anni prima di iniziare a scrivere, durante la Grande Guerra, il suo primo romanzo giallo.",
        testo: "Aperto nel 1881 sul lungomare di Torquay, città natale di Agatha Christie, il Grand Hotel fu la scelta della scrittrice per la sua luna di miele nel 1914. Oggi una suite porta il suo nome, e l'hotel segna l'inizio dell'Agatha Christie Mile lungo la costa che la vide nascere.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Grand_Hotel_Torquay__2763503286_qdc866",
        telefono: "+44 1803 296677",
        email: "",
        web: "https://www.grandtorquay.co.uk/",
        mappa: "Seafront, Torquay, GB",
        lat: 50.46000, lng: -3.54167,
        storia: "grand-hotel-torquay",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/Grand_Hotel_Torquay__2763503286_qdc866"
        ]
      },
      {
        titolo: "Bürgenstock Resort Lake Lucerne",
        luogo: "Bürgenstock Resort · Obbürgen (NW)",
        sommario: "Nel 1964 Sean Connery e la troupe di 'Goldfinger' vissero qui per un mese: la piscina del resort divenne la scena d'apertura del film tratto dal romanzo di Ian Fleming.",
        testo: "Aperto nel 1873 come Hotel Kurhaus, il Bürgenstock è tra i resort più antichi al mondo. Cinque film di James Bond vi furono girati nel corso dei decenni, e nella sua piccola cappella si sposò Audrey Hepburn - un covo di spia immaginaria diventato rifugio di stelle vere.",
        immagine: "https://res.cloudinary.com/dspgc41gt/image/upload/Buergenstock-Hotel_Palace-01ASD_pcd0oi",
        telefono: "+41 41 612 60 00",
        email: "information@burgenstockresort.com",
        web: "https://www.burgenstockresort.com/",
        mappa: "Bürgenstock Resort Lake Lucerne, Obbürgen, NW",
        lat: 46.996601, lng: 8.3793878,
        storia: "burgenstock",
        galleria: [
          "https://res.cloudinary.com/dspgc41gt/image/upload/Buergenstock-Hotel_Palace-01ASD_pcd0oi"
        ]
      }
    ]

  }
};

