# Random User Generator
 
Pagina web che genera persone casuali tramite l'API [randomuser.me](https://randomuser.me) e le mostra in due modi:
 
- un **carosello 3D di card** a doppia faccia (fronte con i dati della persona, retro a forma di scheda SSD);
- un **accordion "Elenco Persone"** con una sezione per ogni persona, che si apre in automatico sulla persona mostrata nel carosello.
 
Il progetto è front-end puro: HTML, CSS e JavaScript, senza build né server.
 
## Funzionalità
 
- Generazione da **1 a 50 persone** (casella numerica + slider sincronizzati).
- Filtro per **genere**: Uomini, Tutti, Donne.
- Filtro per **nazione** con una tendina a selezione multipla (Iran, Finlandia, Francia, Nuova Zelanda, Svizzera, Spagna). Nessuna nazione selezionata equivale a "Tutte".
- Campo **seed** per ottenere sempre lo stesso gruppo di persone. Se il seed è compilato, l'API ignora i filtri di genere e nazione e la pagina mostra un avviso.
- **Carosello**:
  - su desktop (≥ 900px) le card sono disposte a ventaglio 3D;
  - su mobile (< 900px) si vede una card alla volta, con le frecce per scorrere;
  - cliccando la card centrale la si gira tra fronte e retro, cliccando una card laterale la si porta al centro.
- **Accordion** con immagine piccola e nome nel titolo e, nel corpo, nome e cognome, compleanno, stato, città, via, telefono, email e password.
- **Notifiche** (toast) per: limite di 50 persone, seed con filtri attivi, errore di generazione.
- Il nome della città si rimpicciolisce da solo se non entra nel footer della card.
 
## Struttura
 
```
.
├── index.html   struttura della pagina e modelli (card e scheda persona)
├── index.css    stili: input, card, flip 3D, carosello, scheda SSD, font
└── index.js     logica: input, chiamata API, creazione card e carosello
```
 
## Avvio
 
1. Metti i tre file nella stessa cartella.
2. Apri `index.html` nel browser (doppio click, oppure con un'estensione tipo *Live Server* di VS Code).
 
Serve una connessione a internet: Bootstrap, Bootstrap Icons, axios e il font Prompt sono caricati da CDN, e le persone arrivano dall'API.
 
## Tecnologie
 
| Cosa | Uso |
|---|---|
| [Bootstrap 6 (alpha 2)](https://getbootstrap.com) | stile base, accordion, toast |
| [Bootstrap Icons](https://icons.getbootstrap.com) | icone (frecce, genere) |
| [axios](https://axios-http.com) | chiamata all'API |
| [randomuser.me](https://randomuser.me/documentation) | dati delle persone |
| Google Fonts – Prompt | font della pagina |
 
## Come funziona
 
### Generazione
 
`generaRandom()` legge i controlli e chiama `https://randomuser.me/api/` con questi parametri (quelli vuoti non vengono inviati):
 
| Parametro | Origine |
|---|---|
| `results` | casella numerica / slider |
| `gender` | attributo `gender` del bottone attivo (`male`, `female` o vuoto) |
| `nat` | codici delle nazioni spuntate, separati da virgola (es. `fr,es,ch`) |
| `seed` | campo seed |
 
Con la risposta, `creaCard()` crea una card e una scheda dell'accordion per ogni persona.
 
### Modelli da clonare
 
Nell'HTML esistono una card (`.box`) e una scheda persona (`.person-accordion .accordion-item`) di esempio. Il JS le usa come **modelli**: le clona per ogni persona, riempie i dati con `textContent` e le sostituisce a ogni nuova generazione. Per cambiare l'aspetto di una card o di una scheda basta modificare il modello nell'HTML.
 
I campi della scheda persona sono riconosciuti dall'attributo `data-campo` (`nome`, `compleanno`, `stato`, `citta`, `street`, `telefono`, `mail`, `password`). Per aggiungerne uno: aggiungi la riga nell'HTML con un nuovo `data-campo` e il relativo valore nell'oggetto `campi` di `creaSchedaPersona()`.
 
### Carosello
 
`posizionaCard()` calcola, per ogni card, la distanza dalla card attiva e scrive variabili CSS (`--x`, `--rot`, `--s`, `--o`, `--z`) e classi (`attiva`, `fuori`, `girata`). Il CSS usa quelle variabili per disegnare il ventaglio 3D, e le transizioni rendono il movimento fluido. Le costanti in cima a `index.js` regolano l'effetto:
 
| Costante | Effetto |
|---|---|
| `MAX_LATERALI` | quante card per lato restano visibili |
| `ANGOLO` | inclinazione delle card laterali |
| `SCALE_LATERALI` | scala della card centrale e delle laterali |
| `POS_X` | distanza orizzontale per ogni posizione |
 
Ogni volta che la card attiva cambia, `aggiornaScheda()` apre la scheda corrispondente nell'accordion e chiude le altre, e `aggiornaFrecce()` disabilita le frecce ai due estremi.
 
 ## Scalare la card

Tutta la card (foto, testi, bordi, frecce, prospettiva 3D) si ridimensiona
modificando **una sola variabile** in `index.css`, dentro `.WrapperCard`:

| Valore | Effetto |
|--------|---------|
| `1`    | card piccola |
| `1.5`  | dimensione predefinita |
| `2`    | card grande |

**Come funziona:** ogni misura della card è scritta come
`calc(Xrem * var(--scale))`, quindi cambiando `--scale` si
ridimensionano tutte insieme mantenendo le proporzioni. Su schermi piccoli
(`max-width: 560px` o `max-height: 500px`) la scala viene ridotta
automaticamente a circa il 67% del valore impostato.

**Nota:** il ventaglio 3D si attiva da 900px di larghezza. Con scale molto
alte (> 2) le card laterali escono dallo schermo: in quel caso alza il
breakpoint di `900px` nelle due media query di `index.css` e nel
`matchMedia` di `index.js` (devono restare uguali).

### Organizzazione di `index.js`
 
Il file è diviso in regioni:
 
1. **Puntatori**: riferimenti agli elementi del DOM.
2. **Costanti e stato**: URL, limiti, parametri del carosello, `cards` e `schede`.
3. **Avvio**: valori iniziali e prima generazione.
4. **INPUT**: casella numerica e slider, bottoni del genere, toast, tendina nazioni.
5. **GenerazioneUser**: chiamata all'API.
6. **CreazioneCard**: creazione di card e schede, adattamento del nome della città.
7. **Carosello**: posizionamento, frecce, selezione e scorrimento.
 
## Crediti
 
Dati forniti da [randomuser.me](https://randomuser.me). Immagini delle persone e informazioni generate casualmente.
 
