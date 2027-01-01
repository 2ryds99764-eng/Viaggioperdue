# Viaggioperdue · T42 - Istruzioni

## Cosa c'è in questa cartella

- **index.html** - la pagina iniziale (landing page) su cui atterri da Instagram
- **categoria.html** - la pagina che mostra le schede; serve per tutte e cinque le categorie
- **racconto.html** - la pagina con il racconto "Appunti di viaggio in Italia"
- **storia.html** - la pagina con la storia lunga di un luogo (es. la Trattoria Campanini)
- **mappa.html** - la mappa con tutte le località puntate (Leaflet + OpenStreetMap)
- **in-movimento.html** - «In movimento»: le clip Vimeo già presenti nei racconti, negli Escape e negli itinerari, una sola pagina con un lettore al tocco per ciascuna (vedi sotto)
- **stile.css** - la grafica (colori, font, impaginazione)
- **motore.js** - la logica che costruisce le pagine
- **dati.js** - ★ I CONTENUTI: schede, categorie, racconto e testi del sito ★
- **storie.js** - ★ le storie lunghe dei luoghi (pagina storia.html) ★
- **assets/** - la cartella con le fotografie e il logo
    - `logo-t42.png` - il logo a colori (intestazione)
    - `logo-t42-bianco.png` - il logo bianco (piè di pagina scuro)

Il logo e il racconto sono già inseriti. Il racconto vive nel blocco
`racconto:` dentro **dati.js**: per modificarlo cambi i paragrafi tra
virgolette, esattamente come per le schede.

---

## 1 · Mettere il sito online su Aruba

1. Accedi al pannello Aruba e apri la sezione **FTP / Gestione File** (oppure usa un
   programma come FileZilla con i dati FTP che trovi nel pannello Aruba).
2. Entra nella cartella pubblica del tuo spazio web (di solito si chiama
   **www** oppure **htdocs**).
3. Carica lì dentro **tutti i file** di questa cartella, mantenendo anche la
   cartella **assets** con le foto.
4. Apri il tuo indirizzo (es. www.iltuosito.it): vedrai la pagina iniziale.

> Non serve database né installazioni. È un sito statico: si carica e funziona.

### Il link da Instagram
Nella biografia di Instagram metti l'indirizzo del sito (es. www.iltuosito.it).
Chi clicca atterra su **index.html**. Da lì, toccando una categoria, arriva alla
pagina dedicata. È esattamente il percorso Step 1 → Step 2 che avevi descritto.

---

## 2 · Aggiungere o modificare i contenuti

Apri **dati.js** con un editor di testo (anche il Blocco Note va bene).
In cima al file trovi le istruzioni dettagliate. In sintesi:

- Ogni scheda è un blocco tra parentesi graffe `{ ... }`.
- Per aggiungerne una, copia un blocco esistente e incollalo sotto, dentro le
  parentesi quadre `[ ... ]` della categoria giusta.
- Cambia solo i testi **tra virgolette**. Non toccare le parole prima dei due punti
  (`titolo:`, `luogo:`, `testo:`...).
- Ogni blocco `{ }` finisce con una virgola.
- Salva e ricarica **dati.js** su Aruba. Il sito è aggiornato.

### Il pulsante "Chiama per prenotare"
Nel campo `telefono` scrivi il numero con prefisso, senza spazi: `"+390532000000"`.
Comparirà un pulsante che, da cellulare, avvia la telefonata.
Se lasci `""` (vuoto), il pulsante non appare.

### Il pulsante "Apri in Apple Maps"
Nel campo `mappa` scrivi il nome o l'indirizzo del luogo: `"Stadera, Ferrara"`.
Comparirà un pulsante che apre la posizione in Apple Maps (sull'iPhone si apre
direttamente l'app; altrove nel browser).

### La mappa con tutte le località (coordinate)
La pagina `mappa.html` mostra ogni località come segnaposto, con un colore
diverso per categoria. I segnaposto si posizionano grazie ai campi `lat` e `lng`
presenti in ogni scheda dentro `dati.js`, per esempio:

    lat: 44.8381, lng: 11.6198

Le coordinate attuali sono **approssimative** (ricavate dal nome del luogo).
Per renderle precise:
1. Apri Apple Maps (o Google Maps) e cerca il luogo esatto.
2. Tieni premuto sul punto per far comparire le coordinate, oppure leggile
   nella scheda del luogo.
3. Copia i due numeri: il primo è `lat` (latitudine), il secondo `lng` (longitudine).
4. Sostituiscili in `dati.js` nella scheda corrispondente. Salva e ricarica.

Se una scheda non ha `lat` e `lng`, semplicemente non appare sulla mappa
(ma resta regolarmente nella sua pagina-categoria).

### Le fotografie
1. Carica la foto nella cartella **assets** su Aruba.
2. In `dati.js`, nel campo `immagine`, scrivi il nome del file:
   `"assets/nome-foto.jpg"`.
3. Se lasci `""` (vuoto), al posto della foto appare un riquadro azzurro
   con la scritta "fotografia".

> Consiglio: ridimensiona le foto a circa 1600 pixel di lato lungo prima di
> caricarle, così le pagine restano leggere e veloci sul telefono.
> Le foto già presenti sono state ottimizzate per questo.

---

## 3 · Cambiare il testo della pagina iniziale

Sempre in **dati.js**, in alto, nel blocco `sito:` puoi cambiare il payoff,
l'introduzione e l'indirizzo Instagram.

---

Buon viaggio. Per due.

---

## Campi extra di una scheda (facoltativi)

Oltre a titolo, luogo, sommario, testo, immagine, telefono e mappa, una scheda
può avere:

- `email: "indirizzo@dominio.it"` → pulsante **Scrivi**
- `web: "https://..."` → pulsante **Sito web**
- `storia: "campanini"` → pulsante **Leggi la storia →** che apre
  `storia.html?s=campanini`
- `galleria: [ "assets/foto1.jpg", "assets/foto2.jpg" ]` → le foto mostrate
  nella pagina storia

## Aggiungere la storia lunga di un luogo

Le storie stanno nel file `storie.js` (non più in `dati.js`): le carica solo
la pagina storia, così le altre pagine restano più leggere. Ogni storia ha una
chiave (es. `campanini`) richiamata dal campo `storia` della scheda in `dati.js`.
Struttura:

    T42.storie = {
      campanini: {
        occhiello: "Trattoria Campanini · Busseto",
        titolo: "Una storia di campagna, di tavola e di famiglia",
        sottotitolo: "Madonna dei Prati - Busseto",
        copertina: "assets/campanini-sala.jpg",
        paragrafi: [
          "Primo paragrafo...",
          "§ Titolo di sezione",      ← un paragrafo che inizia con § diventa
          "Altro paragrafo...",          un sottotitolo nella pagina
        ]
      }
    };

La galleria in fondo alla pagina storia viene presa dal campo `galleria`
della scheda collegata.

---

## La Guida ai ristoranti (pagina di ricerca)

La pagina `guida.html` mostra l'archivio dei ristoranti con una ricerca per
**nome** e un filtro per **regione**. I dati stanno nel file `guida.js`; gli
alberghi (pagina `hotel.html`) in `hotel.js`. Ogni voce ha questa forma:

    {"nome":"...", "luogo":"Città (PR)", "regione":"Toscana",
     "prov":"FI", "tel":"+39...", "web":"https://...", "mappa":"...testo per Apple Maps..."}

Per aggiungere o correggere un ristorante puoi modificare direttamente una riga
in `guida.js`. La regione serve per il menu a tendina: scrivila per intero
(es. "Lombardia"). Se la lasci vuota, il ristorante compare comunque nella
ricerca per nome, sotto "zona non indicata".

### Da dove vengono i dati: il repository è la fonte

La fonte dei contenuti è questo repository. `guida.js`, `hotel.js`, `dati.js`,
`storie.js`, `itinerari.js` ed `escape.js` si modificano direttamente, con
modifiche puntuali (una scheda, un campo). Non si sostituisce mai un file intero
con una copia presa da fuori (un'altra cartella, un allegato, un file generato
altrove): si perderebbero le correzioni fatte nel frattempo.

Negli itinerari (`itinerari.js`) il video si indica con `vimeo` ("id" o
"id/hash"), `videoPoster` (immagine Cloudinary mostrata prima del tocco; se manca
si usa la copertina) e `videoTitolo` (titolo del lettore; se manca si usa il
titolo dell'itinerario): niente si carica da Vimeo finché non si tocca il poster.

Negli Escape (`escape.js`) la `finestra` può avere il campo facoltativo
`chiusure`: un elenco di intervalli `{dal:"AAAA-MM-GG", al:"AAAA-MM-GG"}`, estremi
compresi, in date locali. Serve solo al bollino «APERTA/CHIUSA OGGI»: se almeno
un intervallo tocca l'anno di oggi, il bollino dice «CHIUSA OGGI» dentro un
intervallo e «APERTA OGGI» fuori; altrimenti vale il mese di `mesi`, come senza il
campo. Le caselle dei mesi e la legenda non cambiano. Oggi lo usa solo Il Borro
(chiusura 7 gennaio - 11 febbraio 2027).

La pagina `in-movimento.html` raccoglie da sola le clip Vimeo di `storie.js`
(`vimeo`, `videoPoster`), `escape.js` (`video`) e `itinerari.js` (`vimeo`,
`videoPoster`, `videoTitolo`): non c'è un elenco a parte, una clip aggiunta a
uno di questi file compare anche lì. Ordine per numero Vimeo decrescente (le
ultime caricate in alto); i video YouTube restano fuori. Ogni clip porta al suo
testo e ne suona una sola alla volta. Un video di Escape può avere il campo
facoltativo `anteprimaClip` (indirizzo di un'immagine): la pagina «In movimento»
la usa come copertina al posto di `poster`, mentre l'Escape usa sempre `poster`. In home la raggiunge un riquadro
«In movimento», subito dopo quello della mappa, e la voce «In movimento» del menu.

Il menu del sito (il pulsante a tre barrette in alto a destra) è costruito da
`motore.js` (`costruisciMenu`, voci in `MENU_VOCI`) con la grafica in
`stile.css`: compare in ogni pagina che carica `motore.js`, senza markup da
copiare nelle pagine. Per aggiungere, togliere o spostare una voce basta
cambiare `MENU_VOCI`; `pagine` dice in quali pagine (valore di `data-pagina`)
la voce è evidenziata. Voci: Home, Racconti (la sezione delle categorie in
home), Itinerari, Escape, Alberghi, Ristoranti, Mappa, In movimento, Chi siamo.
«Home» punta a `./index.html` e non a `index.html`, che `ritorno.js`
riscriverebbe in «Riprendi il viaggio». Il menu si chiude con la X, con Esc o
scegliendo una voce; a menu aperto la pagina sotto non scorre (anche con Lenis,
che `lenis-liscio.js`, `scroll.js` e `scroll-itinerario.js` espongono come
`window.vpdLenis`) e il banner dei cookie di iubenda resta sopra e utilizzabile.
I riquadri della home, i link di ritorno e il piè di pagina restano come prima.
In cima alla pagina il pulsante non ha fondo (linee chiare sulle foto, blu scuro
sulla carta); dopo lo scorrimento ha un piccolo fondo color carta. Nelle pagine
di guida e alberghi la barra di ricerca lascia spazio al pulsante solo quando è
fissata in cima.
All'apertura la pagina si vela, il pannello entra da destra e poi compaiono le
voci (meno di un secondo in tutto); alla chiusura velo, pannello e voci sfumano
insieme. Sopra i 600 px il pannello è largo 440 px e un clic sul velo lo chiude;
sotto occupa tutto lo schermo. Con «riduci movimento» attivo non c'è animazione.

Gli Excel d'archivio sono in ~/Documents/archivio-viaggioperdue, fuori dal
repository: sono solo materiale d'archivio, fermi all'estate 2026. Una
rigenerazione da essi cancellerebbe centinaia di schede: a dicembre 2026
`guida.js` ha 576 ristoranti contro le 364 righe dell'Excel, `hotel.js` 338
alberghi contro 121. Non esiste più nessuna conversione automatica dalla rubrica
(.vcf) o dagli Excel.

Questo file LEGGIMI.md è pubblicato sul sito: non va scritto qui nulla che non
debba essere leggibile da chiunque (nomi di persone, numeri, credenziali).

---

## Il controllo automatico prima di ogni commit

Prima di ogni `git commit` parte da solo `.githooks/pre-commit`, che lancia
`controlla-dati` (coerenza di dati.js, storie.js, itinerari.js, guida.js e
hotel.js) e `genera-copertine --controlla` (il precaricamento delle copertine
allineato ai dati). Se trova un ERRORE il commit si ferma e dice cosa correggere;
gli AVVISI non lo fermano. Tra i controlli: un file locale (per esempio
`assets/...`) indicato da una scheda o storia pubblicata deve esistere davvero,
altrimenti è un ERRORE; per le «presto online» c'è solo una riga di avviso.
Altre due guardie contro le sostituzioni di file intero: è un ERRORE se
`guida.js` o `hotel.js` hanno più di 5 schede in meno rispetto all'ultimo commit,
e se `dati.js` contiene di nuovo le storie (`T42.storie`, che vivono solo in
`storie.js`). Se il calo di schede è voluto (per esempio tante chiusure insieme)
si autorizza così: `T42_CONSENTI_CALO=1 git commit ...`.
Attenzione: le guardie funzionano solo sul Mac dove l'hook è attivo; una modifica
fatta dall'interfaccia web di GitHub le salta.
Nel sito non si usa il trattino lungo (il carattere U+2014): si scrive il trattino semplice «-»;
un trattino lungo in un dato blocca il commit.
Testi del sito: niente trattini lunghi (lo verificano controlla-dati e test-trattini), niente formule ripetute da un testo all'altro, niente contrasti del tipo "non è X, ma Y" né aggettivi generici come "autentico".

- **Riattivarlo** su un altro computer (una volta, dalla cartella del sito):
  `git config core.hooksPath .githooks`
- **Saltarlo** in un caso eccezionale: `git commit --no-verify`. Conviene solo
  per commit che non toccano i dati (per esempio un testo di istruzioni) quando
  il controllo è bloccato da un problema già noto; mai per pubblicare dati che
  danno ERRORE.

---

## Il giro di controllo del sito pubblicato (prima di pubblicare)

Le verifiche in produzione, come quelle in locale, si fanno con iubenda e
con le statistiche di Cloudflare (Web Analytics) bloccati: lo script dei
cookie non viene mai eseguito e le prove non finiscono nelle statistiche.
Tutti i test e gli script di misura che aprono un browser (in .github/scripts)
importano `blocca-iubenda.mjs`, che risponde a vuoto alle richieste verso
iubenda.com, cloudflareinsights.com (con i loro sottodomini) e qualsiasi
indirizzo /cdn-cgi/rum; il lavoro lo fa `blocchi-rete.mjs`. Alla fine ogni
script stampa, per i due gruppi, quante richieste ha viste, quante ne ha
servite vuote e quante sono arrivate in rete o sono sfuggite al blocco:
queste ultime devono essere zero, altrimenti lo script esce con errore. Il
banner dei cookie quindi non compare nelle prove, e il suo funzionamento con
il sito lo controlla solo test-benvenuto, che importa `blocca-statistiche.mjs`
(blocca le statistiche, lascia passare iubenda).

`node .github/scripts/test-risposte-errore.mjs` apre una per una tutte le
pagine del sito pubblicato (home, guida, hotel, itinerari, escape, in movimento, mappa, ogni
categoria, ogni storia, ogni itinerario e ogni escape), le scorre fino in fondo
e segnala ogni risposta con errore (404 e simili) e ogni errore della console,
con la pagina e l'indirizzo. Esce con errore se trova problemi del sito; quelli
di servizi esterni (Cloudflare...) li elenca a parte. Non parte da
solo: si lancia a mano prima di pubblicare, o dopo, per controllare il sito
online. Dura circa 75 secondi. Con `--base http://localhost:<porta>` lo si
prova su una copia locale.

Limiti: usa un solo profilo (telefono 412×823, senza JPEG XL); non interagisce
con la pagina (filtri, ricerca, concierge non vengono provati); una risposta
corretta non garantisce che l'immagine sia quella giusta o sia valida; la durata
di 75 secondi è misurata solo con la rete di questo computer.

`node .github/scripts/test-trattini.mjs` apre le stesse pagine (più la home con la data fissata a luglio, per il banner estivo, e la home come prima visita, con l'overlay di benvenuto) e cerca trattini lunghi nel testo reso, nei titoli, nelle meta, negli alt e nel JSON-LD; esce con errore e mostra pagina e frase se ne trova.
Si lancia a mano prima di una pubblicazione (circa 65 secondi).

`node .github/scripts/test-benvenuto.mjs` verifica l'overlay di benvenuto insieme al banner dei cookie: con il banner aperto l'overlay non compare; dopo «Rifiuta tutto» e dopo «Accetta tutto» compare e non copre i pulsanti; il visitatore di ritorno non lo vede; con iubenda bloccato compare subito.
Si lancia a mano prima di una pubblicazione che tocca motore.js o l'overlay, con l'opzione --base per una copia locale; sul pubblicato clicca «Rifiuta tutto» e «Accetta tutto» e può quindi generare record nel registro dei consensi di iubenda: per le prove preferire --base (anche in locale il banner viene da iubenda, quindi i record non sono esclusi del tutto).

`node .github/scripts/test-link-mappa.mjs` controlla il link «Mappa» di ogni ristorante della guida e di ogni albergo, come lo vedono un computer Windows (Google Maps, come su Android) e un iPhone (Apple Mappe). Per i ristoranti il testo cercato deve contenere il nome del locale, senza «undefined», virgole doppie, iniziali o finali, né spazi doppi, e l'indirizzo deve restare sotto i 400 caratteri; per gli alberghi il link deve essere identico a quello dell'ultimo commit (con `--rif <commit>` se ne sceglie un altro).

`node .github/scripts/test-ritorno.mjs` (su una copia locale) controlla che in ogni pagina il collegamento di ritorno in alto verso la home legga «Riprendi il viaggio» già quando la pagina ha finito di caricarsi, anche con gli script in arrivo in tempi diversi, e che il link «Home» del footer resti «Home».
Non apre pagine e non usa la rete: dura meno di un secondo e si lancia a mano prima di una pubblicazione che tocca motore.js, mappa-fix.js, guida.js o hotel.js.
