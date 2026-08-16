# Openstaande punten

## ⚠️ Moet weg vóór de site echt live gaat

Dit is tijdelijke vulling om het ontwerp te kunnen beoordelen. Alles hieronder
toont nu een oranje markering op de site. Zodra je de echte gegevens invult,
verdwijnen die markeringen vanzelf — je hoeft niets aan de opmaak te doen.

| Wat | Waar | Hoe je het vervangt |
| --- | --- | --- |
| **Drie verzonnen klantenreacties** | `components/Testimonials.tsx` | Zet de echte reacties in de lijst `echteReacties`. De voorbeelden en hun "Voorbeeld"-labels verdwijnen dan automatisch. |
| **Richtprijzen haarwerken** (`vanaf € 495` / `vanaf € 1.450`) | `lib/site.ts`, object `prijzen` | Vul het juiste bedrag in en zet `voorlopig` op `false`. |
| **Telefoonnummer** `014 00 00 00` | `lib/site.ts` | Staat op ~8 plekken, maar komt overal uit dit ene veld. |
| **BTW-nummer** `BE 0000.000.000` | `lib/site.ts` | Ook het ondernemingsnummer nakijken voor de voettekst. |
| **Huisnummers van de drie vestigingen** | `lib/site.ts` | Komen uit de mockup, nog niet bevestigd. |

Verzonnen klantenreacties zonder markering online zetten valt onder oneerlijke
handelspraktijken. Vandaar dat ze nu zichtbaar gelabeld staan.

## Nog aan te leveren

- **Foto's** — overal staan nu plaatshouders. Dit is de grootste visuele winst
  die er nog te halen valt; het grootste vlak op het scherm is nu een lege
  rechthoek.
- **Sociale profielen** voor de voettekst (Instagram, Facebook).
- **Juridische teksten**: de `[datum invullen]` en de drie `todo`-blokken op
  `/juridisch`, bij voorkeur na nazicht door boekhouder of jurist.

## Nog te bouwen

- Contactformulier echt laten versturen (bij Groepvbm ging dat via Resend).
- Afspraakkiezer koppelen aan een echt boekingssysteem.
- Nieuwsbrief in de voettekst koppelen.
- Kaart op `/contact` vervangen door een echte kaart.

## Later overwegen

- Eigen pagina's voor "Toupet voor mannen" en "Onderhoud & herstel" in plaats
  van ankers. Die zoektermen trekken eigen verkeer.
- Locatiepagina's per gemeente (Geel, Antwerpen, Turnhout) voor lokale
  vindbaarheid.
- Google Business Profile en reviews — voor lokale zoekopdrachten zwaarder dan
  de site zelf.
