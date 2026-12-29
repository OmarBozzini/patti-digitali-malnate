# Patti Digitali Malnate

Sito del Patto Digitale di Malnate: informazioni, calendario degli incontri per genitori e risorse per un uso consapevole della tecnologia.

Sito statico (HTML, CSS e un po' di JavaScript), senza strumenti di build. Pensato prima per smartphone, poi per laptop.

## Pagine

| File | Contenuto |
| --- | --- |
| `index.html` | Home |
| `il-patto.html` | Le regole, età per età |
| `eta-0-3.html`, `eta-3-6.html`, `eta-6-10.html`, `eta-11-13.html`, `eta-14.html` | Una pagina per età: regola, perché, tre cose da fare a casa |
| `patto-di-famiglia.html` | Patto di famiglia da compilare e stampare |
| `calendario.html` | Incontri mese per mese |
| `materiali.html` | Guide, manifesti, libri, siti utili, 5 passi verso il primo smartphone |
| `newsletter.html` | Iscrizione e archivio dei numeri |
| `serata-gennaio-2027.html` | Pagina della serata di gennaio 2027: programma prima, resoconto e materiali dopo |
| `chi-siamo.html` | La nostra strada, sondaggio, contatti |
| `404.html` | Pagina non trovata |

Intestazione e piè di pagina sono scritti in ogni pagina: se cambi un link del menu, cambialo in tutte.

## Come aggiornare

- **Calendario**: modifica `data/eventi.json`. Per aggiungere una data scrivi `"data": "2027-01-20"` e `"ora": "20:30"`; per il luogo, `"luogo"`. Gli stati possibili sono `Da organizzare`, `In preparazione`, `Confermato`, `Svolto`. Il primo incontro non ancora svolto compare come "Prossimo".
- **Pagina di una serata**: copia `serata-gennaio-2027.html` in `serata-mese-anno.html`, cambia `data-serata` e i testi, e in `data/eventi.json` scrivi `"pagina"`. Fino al giorno della serata la pagina mostra il programma e l’iscrizione; dal giorno dopo mostra le sezioni del “dopo” (Com’è andata, Cosa è emerso, Risultati del sondaggio, Materiali), ma solo quelle da cui hai tolto `data-vuota`. Anteprima del “dopo”: aggiungi `?anteprima=dopo` all’indirizzo. I PDF dei materiali vanno in `assets/serate/AAAA-MM/`. Immagine in testata: il disegno della copertina Eventbrite ritagliato, in `assets/img/serate/AAAA-MM-*.webp`; la copertina intera (1200×600, `.jpg`) è l’anteprima per WhatsApp e social (`og:image`). Sondaggi: solo numeri complessivi. L’archivio (Materiali › Dalle nostre serate, link “Archivio delle serate” nel piè di pagina) si riempie da solo con le serate `Svolto` che hanno una pagina; a fine anno sposta le serate svolte nella lista `archivio` di `data/eventi.json` invece di cancellarle.
- **Pagine per età**: i testi stanno in ogni `eta-*.html`. Le regole proposte nel patto di famiglia stanno in `patto-di-famiglia.html` (blocchi `data-regole`): se cambia una regola, cambiala in `il-patto.html`, nella pagina dell’età e lì. La nota sulla legge in `eta-14.html` è aggiornata a dicembre 2026: ricontrollala ogni tanto.
- **Patto di famiglia**: niente viene inviato o salvato online; i dati restano sul dispositivo di chi compila (`localStorage`) finché non tocca “Ricomincia da capo”. In stampa il foglio deve stare in una pagina A4 anche compilato al massimo.
- **Salva in calendario** (spento dal 29/12/2026: chi si iscrive ha già la conferma e il promemoria di Eventbrite). Per rimetterlo sul calendario basta scrivere il percorso del file in `calendario`, in `data/eventi.json`; nella pagina della serata va aggiunto il link accanto a “Manda su WhatsApp”. Ogni serata può avere un file `data/serata-AAAA-MM-GG.ics` (orari in UTC), indicato in `calendario` in `data/eventi.json`. Se cambiano data, ora o luogo vanno cambiati lì, in `eventi.json` e nella pagina della serata (anche nel blocco `application/ld+json`).
- **Nuova pagina**: aggiungila anche in `sitemap.xml`.
- **Newsletter**: aggiungi i numeri in `data/newsletter.json`. L’iscrizione passa dal modulo Brevo (double opt-in): il link è in `newsletter.html`, nel pulsante “Iscriviti alla newsletter” e nel piè di pagina.
- **Testi e link**: direttamente nei file `.html`.
- **Colori e caratteri**: in cima a `assets/css/style.css` (variabili `--navy`, `--orange`, ...).

## Provarlo sul proprio computer

Il calendario legge i file in `data/`, quindi serve un piccolo server locale (aprire il file con doppio clic non basta):

```
python3 -m http.server 8000
```

poi apri http://localhost:8000.

## Stile

- Colori: blu notte `#13294B`, arancio `#EE7D1B`, pesca `#F4B27A` / `#FCE7D3`, crema `#FBF8F3`, azzurro `#E3F0FA`.
- Caratteri: Bricolage Grotesque (titoli) e Figtree (testi), ospitati nel sito (`assets/fonts/`), senza richieste a Google.
- Nessuna foto di persone o bambini: solo illustrazioni e icone.
- Il sito non usa cookie. Conta le visite in forma anonima (statistiche di Netlify), senza tracciare le persone.

## Pubblicazione

Sono tutti file statici: vanno bene Netlify, Cloudflare Pages o GitHub Pages. Quando il sito avrà un indirizzo definitivo, in ogni pagina conviene rendere assoluto il link dell'immagine di anteprima (`og:image`) per le condivisioni sui social.

## Loghi

I loghi di Patti Digitali, Città di Malnate e Patto Educativo di Comunità appartengono ai rispettivi titolari.
