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

Zie **[TODO.md](TODO.md)**. Let vooral op de eerste tabel daar: de
klantenreacties en de richtprijzen zijn nu tijdelijk ingevuld met verzonnen
gegevens en staan met een oranje label op de site. Die moeten weg vóór de site
echt in gebruik gaat.
