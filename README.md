# Madena — website

Next.js 16 (App Router, TypeScript) met gewone CSS. Geen Tailwind: de huisstijl
komt rechtstreeks uit de design-mockup en werkt met CSS-variabelen.

## Draaien

```bash
npm run dev      # de site op http://localhost:3002
npm run design   # de originele mockup op http://localhost:3003, om te vergelijken
npm run build    # productiebuild
```

Poort 3002 is bewust vast: 3000 en 3001 zijn van de andere projecten in deze map.

## Structuur

| Map | Inhoud |
| --- | --- |
| `app/` | Eén map per route, plus `layout.tsx` en `globals.css` |
| `components/` | Gedeelde onderdelen (header, footer, FAQ, formulieren) |
| `lib/site.ts` | Adressen, telefoon, openingsuren, routes — **enige bron** voor die gegevens |
| `design/index.html` | De originele mockup, ongewijzigd bewaard als referentie |

Routes: `/`, `/haarwerken`, `/hoofdhuidverzorging`, `/haarverlies`,
`/oncologie`, `/over-madena`, `/contact`, `/juridisch`.

## Wat nog niet werkt

Bewust nog niet aangesloten, dit volgt later:

- **Contactformulier** toont enkel een bevestiging, verstuurt niets.
- **Afspraakkiezer** onthoudt de keuze maar boekt niets.
- **Nieuwsbrief** in de voettekst is nog niet gekoppeld.
- **De kaart** op `/contact` is een plaatshouder.

## Nog aan te leveren

Deze gegevens komen uit de mockup en zijn nog niet echt:

- Telefoonnummer `014 00 00 00` en het BTW-nummer in `lib/site.ts`
- De huisnummers van de drie vestigingen (nazien)
- Alle foto's — overal staan nu plaatshouders
- De sociale profielen in de voettekst
- De `[datum invullen]` en de `todo`-blokken op `/juridisch`
- **Richtprijzen voor haarwerken** — het blok "Wat het kost" op de homepage
  toont nu "op aanvraag". Er is bewust geen bedrag verzonnen.
- **Echte klantenreacties** — zie de toelichting in
  `components/Testimonials.tsx`. Bij twee of meer schakelt de weergave vanzelf
  over naar een raster; verzin er geen.
