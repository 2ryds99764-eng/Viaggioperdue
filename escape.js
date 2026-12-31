/* T42 VIAGGIOPERDUE - ESCAPE (weekend fuori rotta, due o tre giorni)
   Schema: T42.escape["slug"] = { ... }
   Pagina di dettaglio: escape.html?e=<slug>
   Pagina elenco: escape-elenco.html */

T42.escape = Object.assign({}, T42.escape, {

  "strongoli": {
    occhiello: "Escape N.1 · Calabria Ionica",
    titolo: "Strongoli",
    regione: "Calabria",
    sottotitolo: "due notti in vigna",
    intro: "Una tenuta del Seicento tra vigne e agrumeti, una stella Michelin in casa, il mare a due chilometri. E nessuna copertura telefonica.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/1C8FD1D2-A27A-4A3E-9BD8-C16779BCD439_umbbim",
    finestra: {
      tipo: "tre-stati",
      mesi: ["chiuso","chiuso","chiuso","aperto","aperto","gozzo","gozzo","gozzo","gozzo","aperto","chiuso","chiuso"],
      legenda: [
        {stato:"aperto", label:"Ristorante aperto"},
        {stato:"gozzo", label:"Gozzo in mare"},
        {stato:"chiuso", label:"Chiuso"}
      ]
    },
    percheCiSiVa: [
      "Si va per stare fermi in un posto solo. L'azienda Ceraudo occupa un borgo del Seicento dentro sessanta ettari di vigneti, uliveti e agrumeti che scendono verso lo Ionio. Dentro ci sono la cantina, l'orto, una piscina all'ombra di ulivi secolari e il Dattilo, il ristorante stellato di Caterina Ceraudo, nato in un vecchio frantoio.",
      "Il cellulare non prende. È il primo dato da sapere e, per molti, la ragione principale per andarci."
    ],
    base: [
      {
        nome: "Azienda Ceraudo - Relais Dattilo",
        luogo: "Contrada Maremonti 4/6, Strongoli (KR)",
        dettaglio: "4 CAMERE + 2 APPARTAMENTI",
        testo: "Sei sistemazioni in tutto, ricavate nel borgo tra ulivi, pini marittimi, limoni e melograni. Chi decide all'ultimo momento non entra: per un weekend di alta stagione servono due o tre mesi di anticipo.",
        tel: "0962865613",
        mappaIndirizzo: "Contrada Maremonti 4/6, Strongoli, KR",
        sitoWeb: "https://www.dattilo.it",
        prenotaWhatsapp: "393423976594",
        nota: "Il numero è quello dell'ufficio dell'azienda. In tenuta il cellulare non prende: per il tavolo si usa WhatsApp o la mail.",
        testoExtra: "Il tavolo si prenota a parte, e conviene farlo prima ancora della camera."
      }
    ],
    giornate: [
      {
        titolo: "Arrivo e cantina", giorno: "VEN",
        paragrafi: ["Check-in nel pomeriggio, il tempo di girare il borgo e la piscina. Verso le sei, visita alla cantina e degustazione: tre o cinque calici con un assaggio salato. La sera, cena al Dattilo."]
      },
      {
        titolo: "Il bivio", giorno: "SAB",
        bivio: [
          { titolo: "Versione mare", periodo: "GIU – SET", testo: "Tre ore di gozzo lungo la costa, bagno nelle calette che da terra non si raggiungono, light lunch preparato dal ristorante con i vini della tenuta. Si rientra nel primo pomeriggio.", prezzo: "200 € in due · 360 € in quattro" },
          { titolo: "Versione terra", periodo: "APR – MAG, OTT", testo: "Cinquanta minuti nell'entroterra fino a Santa Severina: il castello domina il Marchesato ed è aperto tutti i giorni, mattina e pomeriggio. Rientro per il pomeriggio lento in tenuta.", prezzo: "Ingresso al castello" }
        ],
        notaFinale: "Le due versioni non si sommano. Tre ore di barca più il castello riempiono la giornata di tutto tranne che di riposo."
      },
      {
        titolo: "Capo Colonna e ritorno", giorno: "DOM",
        paragrafi: ["Quaranta minuti verso Crotone, fino al promontorio dove resta in piedi una sola colonna del tempio di Hera Lacinia. Accanto al parco c'è il museo. Chiudono entrambi il lunedì: è il motivo per cui questo Escape va da venerdì a domenica e non da sabato a lunedì."]
      }
    ],
    esperienze: [
      { titolo: "Tour in barca con il gozzo", dettaglio: "3 ORE · LIGHT LUNCH E VINI INCLUSI", prezzo: "200 € / 360 €" },
      { titolo: "Degustazione vini con visita alla cantina", dettaglio: "3 O 5 CALICI", prezzo: "da confermare" },
      { titolo: "Il nostro terroir, tra le vigne", dettaglio: "MEZZA GIORNATA", prezzo: "da confermare" },
      { titolo: "Un giorno con la chef", dettaglio: "GIORNATA INTERA", prezzo: "da confermare" }
    ],
    primaDiPartire: [
      { etichetta: "STAGIONE", testo: "Nell'ultima stagione il ristorante ha chiuso dal 3 novembre al 20 aprile." },
      { etichetta: "APERTURA", testo: "Nei mesi di spalla si cena da giovedì a domenica, pranzo solo su prenotazione. In piena estate quasi soltanto la sera." },
      { etichetta: "PRENOTARE", testo: "WhatsApp 342 397 6594 o prenotazioni@dattilo.it. Il fisso è 0962 865613, ma in tenuta il cellulare non prende." },
      { etichetta: "ARRIVARE", testo: "Aeroporto di Crotone a 45 minuti sulla SS106, Lamezia Terme a circa due ore. L'auto serve." },
      { etichetta: "CHIUSURE", testo: "Capo Colonna e il museo chiudono il lunedì. Santa Severina è aperta tutti i giorni." }
    ],
    notaVerifica: "Verificato il 29 agosto 2026. Stagione, giorni di apertura e prezzi vanno riconfermati prima di ogni pubblicazione: i dati sulla chiusura invernale si riferiscono alla stagione precedente."
  },

  "parcines": {
    occhiello: "Escape N.2 · Alto Adige",
    titolo: "Parcines",
    regione: "Trentino-Alto Adige",
    sottotitolo: "due notti tra rogge e frutteti",
    intro: "Un paese di frutteti alle porte di Merano, attraversato da rogge che portano ancora oggi l'acqua ai meli. Due alberghi di charme, uno stesso cognome nobiliare che lega un sentiero del Quattrocento a una delle due case, e un ristorante che è anche un museo di storia asburgica.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/ACE672FF-9A6B-4B59-BC67-C5935A36D9D9_qjbheb",
    finestra: {
      tipo: "due-stati",
      mesi: ["chiuso","chiuso","chiuso","aperto","aperto","aperto","aperto","aperto","aperto","aperto","chiuso","chiuso"],
      legenda: [
        {stato:"aperto", label:"Onkel Taa aperto"},
        {stato:"chiuso", label:"Chiuso"}
      ]
    },
    percheCiSiVa: [
      "Parcines sta all'ingresso della Val Venosta, a un passo da Merano ma fuori dal suo passo turistico. Il paese vive di meleti e di rogge - i canali di irrigazione scavati lungo i pendii, che qui prendono il nome di Waalweg, sentieri dell'acqua prima ancora che percorsi escursionistici. Vista panoramica su Merano da una parte, l'eredità di un castello dall'altra: due alberghi, due modi diversi di raccontare la stessa valle.",
      "Il Waalweg di Parcines fu costruito nel Quattrocento per volontà dei conti von Stachelburg - lo stesso nome che oggi porta uno dei due alberghi di questo Escape, erede diretto di quel casato."
    ],
    base: [
      {
        nome: "Hotel Niedermair",
        luogo: "Vertigen 8, Parcines (BZ)",
        testo: "Architettura organica, legno locale, vista panoramica sulla città termale di Merano e sul Gruppo di Tessa. Gestione Famiglia Kuen.",
        tel: "0473967171",
        mappaIndirizzo: "Vertigen 8, Parcines, BZ",
        sitoWeb: "https://www.hotel-niedermair.com/it"
      },
      {
        nome: "Hotel das Stachelburg",
        luogo: "Via Cascata 7, Parcines (BZ)",
        testo: "Stile alpino contemporaneo, il nome del vicino castello trecentesco che oggi ospita una distilleria biologica. Gestione Famiglia Mazohl.",
        tel: "0473967310",
        mappaIndirizzo: "Via Cascata 7, Parcines, BZ",
        sitoWeb: "https://www.hotel-stachelburg.com/it/"
      }
    ],
    giornate: [
      {
        titolo: "Arrivo", giorno: "VEN",
        paragrafi: ["Si arriva nel pomeriggio e si sceglie - Niedermair o Stachelburg, vista aperta sulla valle o radici in un maniero. La sera si resta nel proprio albergo: entrambi hanno cucina propria, entrambi meritano la prima sera."]
      },
      {
        titolo: "Il sentiero della roggia e gli affreschi di Naturno", giorno: "SAB",
        paragrafi: ["Il Waalweg si segue per un paio d'ore, tra meleti e boschi di betulle, fino alla cascata di Parcines: novantasette metri d'acqua di ghiacciaio, tra le più imponenti delle Alpi. Nel pomeriggio, Naturno, dieci minuti d'auto, custodisce nella chiesa di San Procolo uno dei più antichi cicli di affreschi di tutta l'area di lingua tedesca, pittura carolingia dell'VIII-IX secolo, oggi affiancata da un piccolo museo sotterraneo."],
        note: ["Cena - Onkel Taa, dentro il museo K.u.K. di Bad Egart, Via Stazione 17, Tel/Parcines. Prenotazione consigliata."],
        ristoranti: ["Onkel Taa"]
      },
      {
        titolo: "Congedo", giorno: "DOM",
        paragrafi: ["Prima di ripartire, chi dorme allo Stachelburg può fermarsi alla Distilleria Gaudenz, dentro le mura del castello stesso - degustazioni settimanali di vino e distillati altoatesini."]
      }
    ],
    esperienze: [
      { titolo: "Cena al ristorante-museo Onkel Taa", dettaglio: "MUSEO K.U.K. BAD EGART", prezzo: "da confermare" },
      { titolo: "Ingresso Museo di San Procolo", dettaglio: "AFFRESCHI CAROLINGI", prezzo: "da confermare" },
      { titolo: "Degustazione Distilleria Gaudenz", dettaglio: "CASTELLO STACHELBURG", prezzo: "da confermare" }
    ],
    primaDiPartire: [
      { etichetta: "STAGIONE", testo: "Il museo e ristorante Onkel Taa apre da fine marzo/inizio aprile a inizio novembre, chiuso in inverno." },
      { etichetta: "APERTURA", testo: "Onkel Taa: ristorante 12:00-15:00 e 18:30-23:00, chiuso la domenica sera e il lunedì." },
      { etichetta: "PRENOTARE", testo: "Onkel Taa: tel. 0473 967342 o restaurant@onkeltaa.com." },
      { etichetta: "ARRIVARE", testo: "Aeroporto di Bolzano a circa 40 minuti; stazione di Merano collegata da bus locale a Parcines." }
    ],
    notaVerifica: "Verificato il 2 settembre 2026. Stagione, giorni di apertura e prezzi vanno riconfermati prima di ogni pubblicazione."
  },

  "alghero": {
    occhiello: "Escape N.3 · Sardegna",
    titolo: "Alghero",
    regione: "Sardegna",
    sottotitolo: "due notti tra corallo e bastioni catalani",
    intro: "Una città che parla ancora catalano dopo sette secoli, un museo dedicato al Piccolo Principe dentro una torre del Cinquecento, e uno dei sistemi di grotte marine più spettacolari del Mediterraneo. Tre motivi diversi per la stessa destinazione.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/C79CFCC5-A13D-4DA4-92B8-A660F90F0EB7_dcuv2q",

    percheCiSiVa: [
      "Alghero è la Barceloneta di Sardegna: conquistata dalla Corona d'Aragona nel Trecento, ha conservato fino a oggi il dialetto catalano, l'architettura gotico-catalana e un centro storico chiuso da mura e bastioni che guardano il mare. Le vie del centro portano ancora i nomi in doppia lingua, e la sera i bastioni diventano la passeggiata di tutta la città.",
      "Ma Alghero è anche la Riviera del Corallo: novanta chilometri di costa che hanno reso questa città un centro internazionale della lavorazione dell'oro rosso. Ed è la porta d'accesso a uno dei promontori più spettacolari del Mediterraneo, Capo Caccia."
    ],

    base: [
      {
        nome: "Villa Las Tronas Hotel & Spa",
        luogo: "Lungomare Valencia 1, Alghero (SS)",
        testo: "Ex residenza estiva della Famiglia Reale d'Italia, su un promontorio privato con moli propri per la balneazione e una piscina di acqua di mare.",
        tel: "079981818",
        mappaIndirizzo: "Lungomare Valencia 1, Alghero, SS",
        sitoWeb: "https://www.hotelvillalastronas.it/it/"
      }
    ],

    giornate: [
      {
        titolo: "Arrivo e bastioni catalani", giorno: "VEN",
        paragrafi: [
          "Si arriva nel pomeriggio, con il tempo per un primo giro tra le vie del centro storico - via Carlo Alberto, via Roma, la Cattedrale gotico-catalana in Piazza Duomo. Verso sera, i Bastioni diventano il posto giusto per un aperitivo con vista sul golfo, mentre il sole tramonta dietro Capo Caccia.",
          "Alghero si lascia riconoscere nei dettagli: i cartelli delle strade in doppia lingua, il catalano ancora parlato nelle botteghe, la paella fatta con la fregola sarda al posto del riso."
        ],
        note: ["Cena - Al Refettorio, nel centro storico."],
        ristoranti: ["Al Refettorio"]
      },
      {
        titolo: "Capo Caccia, le Grotte e il Piccolo Principe", giorno: "SAB",
        paragrafi: [
          "L'Escala del Cabirol (654 gradini scavati nella parete del promontorio, disegnata dall'architetto e poeta sardo Antoni Simon Mossa) scende fino alle Grotte di Nettuno: quattro chilometri di sale carsiche, un lago sotterraneo, una spiaggia di sabbia bianchissima sotto il livello del mare. Chi preferisce risparmiare fiato può arrivarci anche via barca, dal porto di Alghero.",
          "Poco distante, nella Baia di Porto Conte, la Torre Nuova del Cinquecento ospita il MASE: qui visse per due mesi, nella primavera-estate del 1944, Antoine de Saint-Exupéry - pilota di ricognizione per le forze alleate, e autore de Il Piccolo Principe. Scrisse in quella baia gran parte de La Cittadella e il suo ultimo testo, prima di trasferirsi in Corsica e scomparire nel suo ultimo volo, il 31 luglio dello stesso anno."
        ],
        note: ["Pranzo o cena - Rafel, sul Lido di Alghero."],
        ristoranti: ["Rafel"]
      },
      {
        titolo: "Il corallo e il congedo", giorno: "DOM",
        paragrafi: [
          "L'ultima mattina è per il Museo del Corallo, dentro Villa Costantino - una villa liberty del 1927 sul lungomare. Il corallium rubrum, pescato lungo la Riviera del Corallo, ha reso Alghero un centro internazionale di lavorazione: la Scuola del Corallo, fondata negli anni Cinquanta, è oggi una delle sole due in Italia, insieme a Torre del Greco.",
          "Si riparte dopo un'ultima passeggiata tra le botteghe di corallo del centro storico, poi la strada verso l'aeroporto, lo stesso scalo di Fertilia dove atterrò Saint-Exupéry nel maggio del 1944."
        ],
        note: [],
        ristoranti: []
      }
    ],

    esperienze: [
      { titolo: "Ingresso Grotte di Nettuno (via terra o mare)", dettaglio: "ESCALA DEL CABIROL O BARCA DA ALGHERO", prezzo: "da confermare" },
      { titolo: "Ingresso MASE - Museo Saint-Exupéry", dettaglio: "TORRE NUOVA, PORTO CONTE", prezzo: "da confermare" },
      { titolo: "Ingresso Museo del Corallo", dettaglio: "VILLA COSTANTINO", prezzo: "7 € intero / 5 € ridotto" }
    ],

    primaDiPartire: [
      { etichetta: "STAGIONE", testo: "Le Grotte di Nettuno sono accessibili solo con condizioni meteo-marine favorevoli. Il MASE ha orari variabili mese per mese: verificare prima di partire." },
      { etichetta: "APERTURA", testo: "Museo del Corallo aperto tutti i giorni, 10:30-13:00 e 17:30-20:00." },
      { etichetta: "PRENOTARE", testo: "MASE e Grotte di Nettuno: verificare tramite Alghero Experience. Museo del Corallo: tel. 079 4134690 o info@fondazionealghero.it." },
      { etichetta: "ARRIVARE", testo: "Aeroporto di Alghero-Fertilia, il più vicino - lo stesso scalo militare dove atterrò Saint-Exupéry nel 1944." }
    ],
    notaVerifica: "Verificato il 2 settembre 2026. Orari, condizioni di accesso alle grotte e prezzi vanno riconfermati prima di ogni pubblicazione."
  },

  "colle-di-val-delsa": {
    occhiello: "Escape N.4 · Toscana",
    titolo: "Colle di Val d'Elsa",
    regione: "Toscana",
    sottotitolo: "due notti tra cristallo e due stelle Michelin",
    intro: "Una sede storica diventata osteria informale, un ristorante due stelle trasferito su una collina di vetro, e un paese che per un secolo ha prodotto il quindici per cento del cristallo del mondo. Un solo cognome, Trovato, lega le prime due cose; un mestiere tramandato per generazioni lega la terza.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1673_tifp4z",

    percheCiSiVa: [
      "Nel 1982 i fratelli Gaetano e Giovanni Trovato aprirono Arnolfo nel centro storico di Colle di Val d'Elsa. Quarant'anni dopo, nel 2022, il ristorante (nel frattempo salito a due stelle Michelin) si è trasferito su una collina di fronte al paese, in un edificio di vetro e marmo disegnato dall'architetto Andrea Milani. La vecchia sede, quella dove tutto è cominciato, non è stata abbandonata: ospita oggi Bis, un'osteria più informale con quattro camere per chi vuole dormire nello stesso luogo dove è nata la leggenda.",
      "Colle di Val d'Elsa è anche, da un secolo, la 'Boemia d'Italia': fino al 2008 concentrava il quindici per cento della produzione mondiale di cristallo e il novantacinque per cento di quella italiana. Un mestiere che si racconta al Museo del Cristallo e si tocca con mano allo spaccio della RCR, l'azienda che ha reso il nome del paese noto in tutto il mondo."
    ],

    base: [
      {
        nome: "Bis Osteria Contemporanea",
        luogo: "Via XX Settembre 50, Colle di Val d'Elsa (SI)",
        dettaglio: "4 CAMERE",
        testo: "Le camere storiche di Arnolfo, nell'edificio dove il ristorante è nato nel 1982. Camera matrimoniale con benvenuto della cucina, minibar e colazione inclusi.",
        tel: "3387706128",
        mappaIndirizzo: "Via XX Settembre 50, Colle di Val d'Elsa, SI",
        sitoWeb: "https://www.osteriabis.it/camere"
      }
    ],

    giornate: [
      {
        titolo: "Arrivo", giorno: "VEN",
        paragrafi: [
          "Si arriva nel pomeriggio, con il tempo per un primo giro nel centro storico medievale di Colle - le mura, il Duomo, le case-torri che si affacciano su Via del Castello. Il check-in a Bis Osteria è già parte del racconto: le stesse quattro camere che ospitavano gli avventori di Arnolfo prima del 2022, oggi riadattate con lo stesso spirito conviviale del ristorante di sotto.",
          "La sera si cena lì, senza muoversi: la cucina di Bis viaggia tra le regioni italiane, con Toscana e Sicilia, le due radici della famiglia Trovato, sempre presenti in carta."
        ],
        note: ["Si dorme a Bis Osteria (prima delle due notti)."],
        ristoranti: ["Bis Osteria Contemporanea"],
        produttori: []
      },
      {
        titolo: "Il cristallo e la cena stellata", giorno: "SAB",
        paragrafi: [
          "La mattina è per il Museo del Cristallo, allestito nello spazio sotterraneo dell'ex vetreria Boschi dell'Ottocento: un percorso su due livelli racconta come Colle sia diventata, nel Novecento, la 'Città del Cristallo' - fino al 2008, il quindici per cento della produzione mondiale usciva da qui. Poco fuori paese, lo spaccio della RCR Cristalleria Italiana permette di vedere da vicino i calici e i bicchieri che portano il nome di Colle in tutto il mondo, con visite guidate su prenotazione per i gruppi.",
          "La sera è per Arnolfo: due stelle Michelin (la prima nel 1986, la seconda nel 1997), la cucina di Gaetano Trovato, Mentor Chef Award 2024, dietro una parete di marmo giallo di Siena, con vista sul borgo medievale attraverso vetrate a tutta altezza. Non è un caso isolato: tra gli allievi passati dalla cucina di Trovato c'è anche Nino Di Costanzo, oggi chef due stelle di Danì Maison a Ischia."
        ],
        note: ["Ultima notte a Bis Osteria.", "Cena da Arnolfo: prenotare con largo anticipo."],
        ristoranti: ["Arnolfo"],
        produttori: []
      },
      {
        titolo: "Congedo", giorno: "DOM",
        paragrafi: [
          "Prima di ripartire conviene passare da una delle botteghe di cristallo del centro storico, dove i pezzi si incidono ancora a mano con una tecnica tramandata da generazioni di famiglie colligiane."
        ],
        note: [],
        ristoranti: [],
        produttori: []
      }
    ],

    esperienze: [
      { titolo: "Ingresso Museo del Cristallo", dettaglio: "EX VETRERIA BOSCHI", prezzo: "da confermare" },
      { titolo: "Visita guidata RCR Crystal Outlet", dettaglio: "SU PRENOTAZIONE PER GRUPPI", prezzo: "da confermare" },
      { titolo: "Cena da Arnolfo", dettaglio: "DUE STELLE MICHELIN, MENU DEGUSTAZIONE", prezzo: "da confermare" }
    ],

    primaDiPartire: [
      { etichetta: "APERTURA", testo: "Bis Osteria chiude il lunedì; aperta a cena da martedì a venerdì, pranzo e cena il sabato, solo pranzo la domenica." },
      { etichetta: "PRENOTARE", testo: "Arnolfo: tel. 0577 920549 o booking@arnolfo.com, con largo anticipo. Bis Osteria: tel. 338 770 6128." },
      { etichetta: "IL MUSEO", testo: "Chiuso il lunedì e il mercoledì: verificare gli orari aggiornati prima di partire." },
      { etichetta: "ARRIVARE", testo: "Aeroporto di Firenze-Peretola circa 50 minuti; aeroporto di Pisa circa un'ora." }
    ],

    notaVerifica: "Verificato il 4 settembre 2026. Orari, giorni di chiusura e prezzi vanno riconfermati prima di ogni pubblicazione."
  },

  "entra": {
    occhiello: "Escape N.5 · Emilia-Romagna",
    titolo: "Entrà",
    regione: "Emilia-Romagna",
    sottotitolo: "due notti nella Bassa, tra Modena e Ferrara",
    intro: "Una trattoria che un tempo era un intero paese in miniatura (drogheria, osteria, balera, bocce, barbiere), oggi ridotta alla sua parte più buona: la tavola. E un palazzo di campagna con le camere che portano i nomi delle città vicine, come a ricordare che da qui si può andare ovunque.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/IMG_1520_tbokug",

    percheCiSiVa: [
      "Entrà, o meglio Intrà nel dialetto locale, prende il nome dalla terra 'interrata' per bonificare queste zone acquitrinose. Nel 1956, nello stesso casolare che oggi ospita la trattoria, convivevano una drogheria, un'osteria, una balera, il gioco delle bocce e un barbiere - un piccolo centro commerciale ante litteram. Di quegli anni del miracolo economico sono rimasti solo ricordi e qualche oggetto appeso alle pareti: la trattoria, unica sopravvissuta, ha riferimenti catastali che risalgono al 1919, ed è gestita dalla famiglia Previdi dal 1969.",
      "La base è Cento, in provincia di Ferrara ma a metà strada esatta anche da Bologna, tanto che i suoi portici e il centro storico le sono valsi il soprannome di 'piccola Bologna'. Da qui, Modena e Ferrara sono entrambe raggiungibili in circa mezz'ora, per una gita di un giorno da scegliere secondo l'umore."
    ],

    base: [
      {
        nome: "Monteborre",
        luogo: "Via Monteborre 8, Cento (FE)",
        dettaglio: "7 CAMERE",
        testo: "Camere con i nomi delle città vicine (Ferrara, Modena, Bologna, Firenze, Venezia) in un palazzo con camino del 1800, sauna e piscina.",
        tel: "3401401001",
        mappaIndirizzo: "Via Monteborre 8, Cento, FE",
        sitoWeb: "https://www.monteborre.it/"
      }
    ],

    giornate: [
      {
        titolo: "Arrivo, Cento", giorno: "VEN",
        paragrafi: [
          "Si arriva nel pomeriggio, con il tempo per una passeggiata nel centro storico di Cento - i portici in stile bolognese, la casa natale di Guercino, il pittore che qui nacque nel 1591 e che oggi è celebrato ogni anno con un carnevale gemellato con quello di Rio de Janeiro.",
          "La sera si raggiunge Entrà, a una ventina di minuti d'auto: la trattoria che dal 1919 non ha mai chiuso i battenti, oggi guidata dalla famiglia Previdi."
        ],
        note: ["Si dorme a Monteborre (prima delle due notti).", "Cena - Trattoria Entrà."],
        ristoranti: ["Trattoria Entrà"],
        produttori: []
      },
      {
        titolo: "Modena o Ferrara", giorno: "SAB",
        paragrafi: [
          "Una giornata intera per una delle due città, a scelta. Modena significa il Duomo patrimonio UNESCO, la Ghirlandina, le case di Pavarotti e delle grandi case motoristiche della Motor Valley. Ferrara significa il Castello Estense con il suo fossato pieno d'acqua, le mura rinascimentali che si possono percorrere in bicicletta, il centro storico anch'esso patrimonio UNESCO.",
          "Chi preferisce restare nella Bassa può invece dedicare la giornata a Finale Emilia, a pochi minuti da Entrà: per secoli chiamata 'Finale Fedelissimo', fu tappa obbligata delle comunicazioni fluviali tra Modena, Ferrara e Venezia: una vera città d'acqua, con mulini, un porto e un arsenale proprio. Il terremoto del 2012 ebbe qui il suo epicentro: crollarono la Torre dei Modenesi e parte della Rocca Estense, ancora oggi chiusa per restauri. La ricostruzione, lenta, procede."
        ],
        note: ["Ultima notte a Monteborre.", "Cena libera, o di nuovo a Entrà."],
        ristoranti: [],
        produttori: []
      },
      {
        titolo: "Congedo", giorno: "DOM",
        paragrafi: [
          "Prima della strada di casa ci si ferma a Cento: sotto i portici si trova un dolce tipico della zona."
        ],
        note: [],
        ristoranti: [],
        produttori: []
      }
    ],

    esperienze: [
      { titolo: "Ingresso Duomo di Modena", dettaglio: "PATRIMONIO UNESCO", prezzo: "gratuito" },
      { titolo: "Ingresso Castello Estense di Ferrara", dettaglio: "TORRI E FOSSATO", prezzo: "da confermare" }
    ],

    primaDiPartire: [
      { etichetta: "L'AUTO", testo: "Consigliata: Modena e Ferrara sono raggiungibili in circa mezz'ora, ma i collegamenti pubblici nella Bassa sono limitati." },
      { etichetta: "PRENOTARE", testo: "Trattoria Entrà: tel. 0535 97105. Monteborre: tel. 340 1401001." },
      { etichetta: "LA STAGIONE", testo: "Meglio primavera e autunno, per il clima mite della Bassa modenese e ferrarese." },
      { etichetta: "ARRIVARE", testo: "Aeroporto di Bologna a circa 40 minuti; stazione di Bologna Centrale ben collegata con Modena e Ferrara." }
    ],

    notaVerifica: "Verificato il 6 settembre 2026. Orari e prezzi vanno riconfermati prima di ogni pubblicazione."
  },

  "ponte-in-valtellina": {
    occhiello: "Escape N.6 · Valtellina",
    titolo: "Ponte in Valtellina",
    regione: "Lombardia",
    sottotitolo: "una notte o due davanti alle Orobie",
    intro: "Sopra Ponte la strada sale, lascia in basso le case del borgo e si fa più stretta. A circa 1200 metri c’è un prato, e davanti le Orobie con le cime innevate. La strada finisce qui, e viene voglia di fermarsi con lei.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798316907/IMG_3785_fjmfyw.jpg",
    ritaglioCopertinaX: 15,
    finestra: {
      tipo: "due-stati",
      mesi: ["aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto"],
      legenda: [
        {stato:"aperto", label:"Aperto tutti i mesi, su prenotazione"}
      ]
    },

    percheCiSiVa: [
      "A San Bernardo si va per rimanere in alto e attendere la sera senza rumore. La famiglia proprietaria abita accanto al ristorante. Quel che la loro azienda produce passa dalla terra alla tavola, vino compreso.",
      "La cucina parla valtellinese. Si comincia da salumi e formaggi. Seguono gli sciat, che vanno assaggiati caldi, e i pizzoccheri, che non ammettono fretta. Ci sono poi gli gnocchetti alle erbe. Chi ha ancora appetito può gustare l’arrosto o il roastbeef, con le patate di montagna."
    ],

    base: [
      {
        nome: "Agriturismo Al Tiglio",
        luogo: "Località San Bernardo, Ponte in Valtellina (SO)",
        dettaglio: "ALCUNE CAMERE",
        testo: "Le camere sono poche, i posti a tavola anche. Conviene sempre chiamare in anticipo, soprattutto nel fine settimana.",
        tel: "+39 338 2163177",
        mappaIndirizzo: "Al Tiglio, San Bernardo, Ponte in Valtellina, SO",
        lat: 46.19217,
        lng: 9.97853
      }
    ],

    giornate: [
      {
        titolo: "Arrivo", giorno: "VEN",
        paragrafi: [
          "Si sale finché c’è luce, perché le montagne vanno ammirate prima di sedersi a tavola. Poi la cena, e nessun motivo per rimettersi in macchina."
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "Ponte e Teglio", giorno: "SAB",
        paragrafi: [
          "A Ponte, nella chiesa di San Maurizio, basta alzare gli occhi per ammirare la lunetta di Bernardino Luini. A Teglio si visita Palazzo Besta. Nel salone l’Orlando Furioso corre sulle pareti, in un’altra sala il mondo intero è dipinto sulla volta. Al piano terra le stele dell’età del Rame ricordano che la valle era abitata molto prima dei suoi palazzi."
        ],
        link: { testo: "Palazzo Besta, sito web →", url: "https://museilombardia.cultura.gov.it/musei/palazzo-besta/" },
        note: [],
        ristoranti: []
      },
      {
        titolo: "A piedi", giorno: "DOM",
        paragrafi: [
          "D’estate, e con il terreno asciutto, da San Bernardo parte l’anello della Campòndola. Tocca l’alpe Campo, sale al monte e torna dall’alpe di Rhon. Sono circa 4 ore e 900 metri di dislivello, per escursionisti allenati, con tratti esposti in alto. D’inverno è prudente non salire in quota senza esperienza e attrezzatura. Prima di partire chiedete in agriturismo quali sentieri si possono percorrere quel giorno."
        ],
        note: [],
        ristoranti: []
      }
    ],

    primaDiPartire: [
      { etichetta: "PRENOTARE", testo: "Necessario, soprattutto nei fine settimana." },
      { etichetta: "APERTURA", testo: "Tutto l’anno, anche in inverno." },
      { etichetta: "PREZZI", testo: "Contenuti." },
      { etichetta: "PALAZZO BESTA", testo: "Da mercoledì a domenica, 9.30-13 e 14-16.30. La biglietteria chiude mezz’ora prima. Intero 6 euro, pagamento senza contanti." },
      { etichetta: "ARRIVARE", testo: "Da Ponte si sale oltre la chiesetta di San Rocco, poi a sinistra per San Bernardo. Si parcheggia dove finisce l’asfalto. L’auto serve." }
    ],
    notaVerifica: "Informazioni raccolte il 26 e 27 dicembre 2026. Percorso da paesidivaltellina.eu, orari di Palazzo Besta dal sito del museo. Orari e condizioni dei sentieri vanno controllati prima di partire."
  },

  "tuscia-acqua-e-tufo": {
    occhiello: "Escape N.7 · Tuscia",
    titolo: "Tuscia, l’acqua e il tufo",
    regione: "Lazio",
    sottotitolo: "due notti da Soriano alla gola del Fiora",
    intro: "C’è una Tuscia che non si lascia attraversare in fretta. Sale tra i castagni, si sporge su un ponte, prende il largo sul lago e alla fine scende in una gola, dove qualcuno scavò una chiesa per restare solo.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798458333/IMG_9153_dzgeir.jpg",
    finestra: {
      tipo: "due-stati",
      mesi: ["chiuso","chiuso","chiuso","chiuso","chiuso","aperto","aperto","aperto","aperto","aperto","chiuso","chiuso"],
      legenda: [
        {stato:"aperto", label:"Con l’isola: da giugno a ottobre"},
        {stato:"chiuso", label:"Isola Bisentina chiusa o solo in giorni festivi"}
      ]
    },

    video: { vimeo: "1258412885", hash: "8c1c5c964d", titolo: "Tuscia, l’acqua e il tufo", poster: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798458447/IMG_9210_cmfepw.jpg" },

    percheCiSiVa: [
      "Si va per i luoghi che chiedono un piccolo pedaggio di fatica. A Civita si entra a piedi. All’isola si arriva in battello. L’eremo si concede a chi cammina."
    ],

    base: [
      {
        nome: "Locanda Romantica Pucci",
        luogo: "Piazza Cavour 1, Bagnoregio (VT)",
        dettaglio: "IL VENERDÌ",
        testo: "A Bagnoregio, a due passi da Civita.",
        tel: "+39 0761 792121",
        mappaIndirizzo: "Piazza Cavour 1, Bagnoregio, VT",
        sitoWeb: "https://www.hotelromanticapucci.it"
      },
      {
        nome: "Casale Bonaparte",
        luogo: "S.P. Doganella km 17, Cellere (VT)",
        dettaglio: "IL SABATO",
        testo: "Tra gli ulivi di Cellere, sulla strada del Fiora.",
        tel: "+39 349 2577459",
        mappaIndirizzo: "Casale Bonaparte, S.P. Doganella km 17, Cellere, VT",
        sitoWeb: "https://casalebonaparte.it",
        lat: 42.506975,
        lng: 11.737244
      },
      {
        nome: "Palazzo Catalani",
        luogo: "Via Montecavallo 26, Soriano nel Cimino (VT)",
        dettaglio: "IN ALTERNATIVA IL VENERDÌ",
        testo: "A Soriano, per chi preferisce restare tra i castagni.",
        tel: "+39 0761 744030",
        mappaIndirizzo: "Palazzo Catalani, Via Montecavallo 26, Soriano nel Cimino, VT",
        sitoWeb: "https://www.hiltongrandvacations.com/en/resorts-and-destinations/italy/palazzo-catalani-and-soriano-a-hilton-vacation-club"
      }
    ],

    giornate: [
      {
        titolo: "Soriano e Civita", giorno: "VEN",
        paragrafi: [
          "Al Pian della Britta c’è un castagneto che negli anni Dieci del Novecento fermò Luigi Pirandello. Gli dedicò dei versi, oggi incisi su una lapide. Soriano gli entrò anche nelle novelle, come in Rondone e rondinella.",
          "Nel pomeriggio si visita Civita di Bagnoregio. Ci si arriva soltanto a piedi, lungo il ponte. Di là, Civita poggia su uno sperone di tufo, in mezzo ai calanchi, con l’aria di chi sa di non avere tutto il tempo. Si dorme alla Locanda Romantica Pucci. Chi preferisce invece restare tra i castagni trova a Soriano nel Cimino Palazzo Catalani, un’antica dimora nobiliare con vista sul borgo. Da lì, per cena, si va a Caprarola, alla Trattoria del Cimino. La tavola merita il viaggio."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798457831/IMG_7257_s0tmdm.jpg", alt: "Soriano nel Cimino" },
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798457831/IMG_7247_llrhz4.jpg", alt: "Soriano nel Cimino" },
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798458332/IMG_9180_wlnjls.jpg", alt: "I calanchi di Civita" }
        ],
        note: [],
        ristoranti: ["Trattoria del Cimino da Colombo"]
      },
      {
        titolo: "Marta e l’isola", giorno: "SAB",
        paragrafi: [
          "A pochi chilometri da Capodimonte c’è Marta, borgo di pescatori che con il lago ha una lunga confidenza, non sempre pacifica. Un secolo fa le case avevano i piedi nell’acqua. Quando soffiava la tramontana le onde battevano sui muri, e nei giorni calmi continuavano a consumarli.",
          "Nel 1927 si decise di mettere della terra tra il paese e il lago. Si lavorò nelle giornate tiepide e senza vento, «cogli uomini in acqua fino alla cintola», scrisse l’ingegner Manini. Nel 1929 il muro era finito. Oggi su quel terrapieno si passeggia tra gli alberi.",
          "Da Capodimonte il battello punta sulla Bisentina. I Farnese ne fecero un giardino, e c’è chi vi riconosce la Malta, il carcere che Dante ricorda nel Paradiso. Tra lecci e cappelle si cammina con la guida per quasi tre ore. La sera si raggiunge il Casale Bonaparte, tra gli ulivi di Cellere, che fu il casino di caccia di Luciano, fratello di Napoleone."
        ],
        link: { testo: "Isola Bisentina, visite →", url: "https://www.isolabisentina.org/visite/" },
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798458447/IMG_9210_cmfepw.jpg", alt: "Il lago di Bolsena da Marta" },
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798458449/IMG_9191_dlli80.jpg", alt: "Il lago di Bolsena da Marta" }
        ],
        note: [],
        ristoranti: ["Pepe Nero"]
      },
      {
        titolo: "L’eremo", giorno: "DOM",
        paragrafi: [
          "Si parte verso il Fiora. Dopo la strada bianca e il bosco, la gola si apre su una parete di tufo con la sua cascata. A sinistra c’è la chiesa. Dentro restano pilastri scolpiti e fiori dipinti, con dodici nicchie che un tempo ospitavano gli apostoli. Si parla di Templari. Il luogo non ha bisogno di loro per farsi ricordare."
        ],
        note: [],
        ristoranti: []
      }
    ],

    primaDiPartire: [
      { etichetta: "ISOLA", testo: "Nel 2026 visite a Pasqua, il 25 aprile, il 1° maggio e poi dal 20 giugno al 1° novembre. Il calendario 2027 va controllato. Prenotazione online, niente visite il lunedì e il mercoledì. Gradini irregolari, scarpe da trekking, acqua da portare." },
      { etichetta: "CIVITA", testo: "Si entra a piedi dal ponte. Biglietto di 5 euro, da controllare." },
      { etichetta: "EREMO", testo: "Strada bianca e un pascolo privato: richiudete il cancello. Scarpe da trekking. Dopo la pioggia c’è fango." },
      { etichetta: "ARRIVARE", testo: "L’auto serve, le tappe sono lontane tra loro." }
    ],
    notaVerifica: "Informazioni raccolte il 28 dicembre 2026 da isolabisentina.org, passaggilenti.com e bancadellamemoriasoriano.weebly.com. Le notizie su Marta vengono dal pannello comunale sul lungolago. Orari, prezzi e sentieri vanno controllati prima di partire."
  },

  "peschici-rupe-e-bosco": {
    occhiello: "Escape N.8 · Gargano",
    titolo: "Peschici, la rupe e il bosco",
    regione: "Puglia",
    sottotitolo: "due notti tra le Tremiti e la Foresta Umbra",
    intro: "C'è un Gargano che guarda il largo e un altro che gli volta le spalle. Da Peschici si raggiungono tutti e due. Basta un giorno per ciascuno.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798576722/copertina-escape_ysvwfs.jpg",
    ritaglioCopertinaX: 0,
    finestra: {
      tipo: "due-stati",
      mesi: ["chiuso","chiuso","chiuso","chiuso","aperto","aperto","aperto","aperto","aperto","chiuso","chiuso","chiuso"],
      legenda: [
        {stato:"aperto", label:"Con la nave per le Tremiti: da maggio a settembre"},
        {stato:"chiuso", label:"Collegamenti ridotti o assenti"}
      ]
    },

    video: { vimeo: "1258565792", hash: "f9d721401a", titolo: "Peschici, la rupe e il bosco", poster: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798576740/poster-video_d2r4o5.jpg", anteprimaClip: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798576722/copertina-escape_ysvwfs.jpg" },

    percheCiSiVa: [
      "Per dormire sopra il mare, in un borgo dove la sera si fa silenzio. Poi per cambiare aria senza cambiare letto, dalle isole ai faggi."
    ],

    base: [
      {
        nome: "Porta di Basso - Le camere",
        luogo: "Via Cristoforo Colombo 38, Peschici (FG)",
        dettaglio: "DUE NOTTI",
        testo: "Camere sparse tra le case del borgo, con il mare davanti.",
        tel: "+39 349 0516527",
        mappaIndirizzo: "Via Cristoforo Colombo 38, Peschici, FG",
        sitoWeb: "https://portadibasso.com/",
        lat: 41.9494,
        lng: 16.0130
      }
    ],

    giornate: [
      {
        titolo: "Arrivo", giorno: "VEN",
        paragrafi: [
          "Si arriva nel pomeriggio e si lascia l'auto fuori dal borgo. Il resto si fa a piedi, tra muri chiari, fino alla rupe. La sera si cena a Porta di Basso, quando il sole scende."
        ],
        note: [],
        ristoranti: ["Porta di Basso"]
      },
      {
        titolo: "Le Tremiti", giorno: "SAB",
        paragrafi: [
          "Le isole compaiono al largo, chiare sull'acqua scura. San Domino ha la pineta e le cale. A San Nicola si sale verso le mura e l'abbazia di Santa Maria a Mare. Si torna la sera, con il sale addosso."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798571040/7249A3F2-2468-4AFE-B11A-255E8C5CC185_k1v9c4.jpg", alt: "Le Isole Tremiti", credito: "Foto: Maria Kovalets su Unsplash", creditoUrl: "https://unsplash.com/@marylooo" }
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "La Foresta Umbra", giorno: "DOM",
        paragrafi: [
          "La strada lascia la costa e sale. La luce si abbassa sotto i faggi e l'aria rinfresca. Si parte dal centro visitatori, poi si sceglie un sentiero e si cammina senza fretta. Da lì si riprende la via di casa."
        ],
        note: [],
        ristoranti: []
      }
    ],

    primaDiPartire: [
      { etichetta: "TREMITI", testo: "D'estate si va in nave da Peschici, non tutti i giorni in bassa stagione. In elicottero Alidaunia collega le isole da Foggia; lo scalo di Peschici va verificato." },
      { etichetta: "TAVOLA", testo: "Porta di Basso è chiuso il martedì e il mercoledì apre la sera. In inverno si ferma: telefonare prima." },
      { etichetta: "FORESTA", testo: "Serve l'auto. Scarpe comode." }
    ],
    notaVerifica: "Informazioni raccolte il 29 dicembre 2026 da portadibasso.com, guide.michelin.com e dai siti dei collegamenti marittimi. Orari, aperture e collegamenti vanno controllati prima di partire."
  },

  "mascognaz-neve-e-quiete": {
    occhiello: "Escape N.9 · Valle d'Aosta",
    titolo: "Mascognaz, la neve e la quiete",
    regione: "Valle d'Aosta",
    sottotitolo: "due notti in un villaggio Walser",
    intro: "Sopra Champoluc c'è un villaggio dove d'inverno l'auto non arriva. I Walser lo abitarono per secoli e le loro case si chiamano rascard. Abbandonato nel Novecento, è stato restaurato da Paolo Vitelli e oggi è un albergo diffuso.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798641831/IMG_1223_lcpp24.jpg",
    finestra: {
      tipo: "due-stati",
      mesi: ["aperto","aperto","aperto","aperto","chiuso","aperto","aperto","aperto","aperto","chiuso","chiuso","aperto"],
      legenda: [
        {stato:"aperto", label:"1 dicembre - 15 aprile e 10 giugno - 15 settembre. Chiedere conferma all'albergo sulle date precise"},
        {stato:"chiuso", label:"Albergo chiuso"}
      ]
    },

    video: { vimeo: "1258773418", hash: "59890db9eb", titolo: "Mascognaz, la neve e la quiete", poster: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798643146/poster-1_c0nep5.jpg" },

    percheCiSiVa: [
      "Per stare in due in un posto dove la sera non si sente niente."
    ],

    base: [
      {
        nome: "Hotellerie de Mascognaz",
        luogo: "Via Dondeynaz 12, Ayas (AO)",
        dettaglio: "DUE NOTTI",
        testo: "Camere negli chalet del villaggio. Si sale con i mezzi dell'albergo.",
        tel: "+39 338 7295708",
        mappaIndirizzo: "Via Dondeynaz 12, Ayas, AO",
        sitoWeb: "https://www.hotelleriedemascognaz.com",
        lat: 45.8308,
        lng: 7.7249
      }
    ],

    giornate: [
      {
        titolo: "L'arrivo", giorno: "VEN",
        paragrafi: [
          "Conviene lasciare l'auto al parcheggio. Con la prenotazione la reception organizza anche la salita. Si posa il bagaglio e si fa un primo giro tra gli chalet, finché c'è luce. Poi la cena."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798641857/IMG_8687_wrsriu.jpg", alt: "Le motoslitte dell'albergo" }
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "Sulla neve", giorno: "SAB",
        paragrafi: [
          "Si cammina, con le ciaspole quando serve, con il Monte Rosa davanti. Al ritorno c'è la spa, con la piscina e la grande vetrata."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798642038/IMG_1235_icftiz.jpg", alt: "Un calice di Enfer d'Arvier" }
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "Senza programma", giorno: "DOM",
        paragrafi: [
          "Il camino nella lounge, un libro, l'ultimo giro fuori. La contemplazione qui non richiede impegno."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798641681/IMG_8649_clmbgh.jpg", alt: "La lounge" }
        ],
        note: [],
        ristoranti: []
      }
    ],

    primaDiPartire: [
      { etichetta: "ACCESSO", testo: "Conviene lasciare l'auto al parcheggio. Si sale in motoslitta d'inverno e in fuoristrada d'estate, su richiesta alla prenotazione." },
      { etichetta: "SPA", testo: "Piscina, idromassaggio, sauna e bagno turco." },
      { etichetta: "STAGIONE", testo: "Chiedere conferma all'albergo sulle date precise." }
    ],
    notaVerifica: "Informazioni raccolte il 30 dicembre 2026 dai documenti dell'albergo e da hotelleriedemascognaz.com. Orari, aperture e collegamenti vanno controllati prima di partire."
  },

  "il-borro-borgo-e-cantina": {
    occhiello: "Escape N.10 · Toscana",
    titolo: "Il Borro, il borgo e la cantina",
    regione: "Toscana",
    sottotitolo: "tre notti nel Valdarno",
    intro: "Nel Valdarno aretino c'è un borgo di pietra al centro di una tenuta di 1.100 ettari. Ferruccio Ferragamo lo ha recuperato a partire dal 1993. Oggi vi si può soggiornare, pranzare o cenare in più ristoranti, con i vini della tenuta.",
    copertina: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798721554/IMG_0862_s6l9hi.jpg",
    finestra: {
      tipo: "due-stati",
      mesi: ["chiuso","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto","aperto"],
      chiusure: [{dal:"2027-01-07", al:"2027-02-11"}],
      legenda: [
        {stato:"aperto", label:"Chiedere conferma all'albergo sulle date precise"},
        {stato:"chiuso", label:"Chiusura indicata da Relais & Châteaux: 7 gennaio - 11 febbraio 2027"}
      ]
    },

    video: { vimeo: "1258956814", hash: "7b8ea802b1", titolo: "Il Borro, il borgo e la cantina", poster: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798721446/poster-1_ur6zze.jpg" },

    percheCiSiVa: [
      "Per stare dentro la natura, in un posto curato fin nei dettagli, e ritrovare a tavola i prodotti della tenuta."
    ],

    base: [
      {
        nome: "Il Borro",
        luogo: "Località Il Borro 1, San Giustino Valdarno (AR)",
        dettaglio: "TRE NOTTI",
        testo: "Si dorme nel borgo e nelle case della tenuta.",
        tel: "+39 055 977053",
        mappaIndirizzo: "Località Il Borro 1, San Giustino Valdarno, AR",
        sitoWeb: "https://www.ilborro.it",
        lat: 43.5412,
        lng: 11.7152
      }
    ],

    giornate: [
      {
        titolo: "L'arrivo", giorno: "VEN",
        paragrafi: [
          "Si sale al borgo sul selciato, tra i muri a secco. Posato il bagaglio, un primo giro tra le case, con la valle tutto intorno. La sera Tuscan Bistrot, dove la cucina toscana è ripresa con mano sapiente. Il carpaccio di rape con ricotta del Borro, ravanelli e rucola è un buon inizio."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798721710/IMG_4959_bhonq8.jpg", alt: "Una camera del Borro" },
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798721630/IMG_0852_m8nbsq.jpg", alt: "Il borgo la sera" }
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "La cantina", giorno: "SAB",
        paragrafi: [
          "La barricaia segue una lunga curva di mattoni, con la luce che scende dall'alto. Poco oltre ci sono le anfore di terracotta. A cena l'Osteria del Borro di Andrea Campani: piccione in crosta, finferli, ribes e cicoria."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798722160/poster-3_yzpdpr.jpg", alt: "La barricaia" }
        ],
        note: [],
        ristoranti: ["Osteria del Borro"]
      },
      {
        titolo: "Le botteghe", giorno: "DOM",
        paragrafi: [
          "L'Oro del Borro è la bottega degli orafi Massimo Sacchetti e David Lazzerini. In un anello a traforo la superficie è lavorata con tale abilità da dare l'effetto di pietre preziose che luccicano. Nei vicoli si trovano altre insegne artigiane."
        ],
        foto: [
          { url: "https://res.cloudinary.com/dspgc41gt/image/upload/v1798722248/IMG_1416_o5bhvy.jpg", alt: "Un anello dell'Oro del Borro" }
        ],
        note: [],
        ristoranti: []
      },
      {
        titolo: "La partenza", giorno: "LUN",
        paragrafi: [
          "Un ultimo sguardo alla valle dal belvedere, prima di scendere."
        ],
        foto: [],
        note: [],
        ristoranti: []
      }
    ],

    primaDiPartire: [
      { etichetta: "DOVE", testo: "Località Il Borro 1, San Giustino Valdarno (AR)." },
      { etichetta: "CUCINA", testo: "I piatti cambiano con la stagione." },
      { etichetta: "STAGIONE", testo: "Chiedere conferma all'albergo sulle date precise." }
    ],
    notaVerifica: "Informazioni raccolte il 31 dicembre 2026 da ilborro.it e relaischateaux.com. Orari, aperture e collegamenti vanno controllati prima di partire."
  }

});
