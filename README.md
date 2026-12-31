# Accessi UnivPM

Pagina di accesso rapido ai servizi online dell'ateneo. Si apre sul complesso di Villarey visto dall'alto; scorrendo (o con la freccia) si attraversa il cortile, si entra e si trovano dodici porte, una per servizio. "Tutte le porte" o il tasto `/` aprono l'elenco con la ricerca.

**Aggiungere o correggere un servizio:** in `index.html`, blocco `GRUPPI`. Porte, menu ed elenco si aggiornano da soli.

**Struttura**

- `index.html`: testi, stile, scorrimento, ricerca
- `src/galleria.js`: la sala 3D (sorgente leggibile)
- `assets/js/sala.js`: la stessa sala, compilata insieme a three.js
- `assets/fonts/`: Newsreader e Instrument Sans, licenza SIL OFL
- `assets/media/`: foto

**Ricompilare la sala** (solo se si modifica `src/galleria.js`):

```bash
npm install --no-save three esbuild && npx esbuild src/galleria.js --bundle --minify --format=iife --global-name=Sala --outfile=assets/js/sala.js
```

**Tasti:** `/` cerca, frecce destra e sinistra cambiano porta, `Invio` apre, `Esc` chiude l'elenco.

**Foto:** vista aerea di Andrea Simonetti; autore della foto del cortile da indicare. Entrambe ingrandite rispetto all'originale.
