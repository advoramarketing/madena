// Centrale plek voor alle NAP-gegevens (naam, adres, telefoon). Die staan op
// meerdere pagina's en moeten overal identiek zijn — dat telt zwaar voor lokale
// SEO. Wijzig ze hier, niet in de pagina's zelf.
//
// LET OP: telefoonnummer, BTW-nummer en de huisnummers komen uit de mockup en
// zijn nog PLAATSHOUDERS. Vervangen voor de site live gaat.

export const site = {
  name: "Madena",
  legalName: "Madena VOF",
  domain: "https://madena.be",
  description:
    "Madena begeleidt u bij haarverlies, haarwerken, pruiken en hoofdhuidverzorging. Eigen atelier, eigen collectie en 25 jaar ervaring. Vestigingen in Geel, Antwerpen en Turnhout.",
  tagline: "Haar en hoofdhuid, in vertrouwde handen.",

  /** PLAATSHOUDER — echt nummer nog aan te leveren. */
  phone: "014 00 00 00",
  phoneHref: "tel:+3214000000",
  email: "info@madena.be",
  /** PLAATSHOUDER — echt ondernemingsnummer nog aan te leveren. */
  vat: "BTW BE 0000.000.000",

  hours: {
    short: "Ma–vr 9:00–18:00 · za 9:00–16:00",
    lines: ["Maandag t.e.m. vrijdag: 9:00–18:00", "Zaterdag: 9:00–16:00", "Zondag gesloten"],
  },

  locations: [
    { name: "Madena Geel", city: "Geel", address: "J.-B. Stessensstraat 1, 2440 Geel" },
    { name: "Madena Antwerpen", city: "Antwerpen", address: "Plantinkaai 18, 2000 Antwerpen", note: "atelier" },
    { name: "Madena Turnhout", city: "Turnhout", address: "Grote Markt 12, 2300 Turnhout" },
  ],
} as const;

/**
 * Prijzen.
 *
 * `voorlopig: true` betekent dat het bedrag verzonnen is om de opmaak te kunnen
 * beoordelen; de site toont er dan een zichtbare markering bij. Zet het op
 * false zodra Madena het echte bedrag bevestigd heeft — dan verdwijnt de
 * markering vanzelf.
 */
export const prijzen = {
  adviesgesprek: { bedrag: "Gratis", voorlopig: false },
  hoofdhuidanalyse: { bedrag: "€ 50", voorlopig: false },
  confectie: { bedrag: "vanaf € 495", voorlopig: true },
  maatwerk: { bedrag: "vanaf € 1.450", voorlopig: true },
} as const;

/** Routes op één plek, zodat een slug-wijziging niet door alle pagina's moet. */
export const routes = {
  home: "/",
  haarverlies: "/haarverlies",
  haarwerken: "/haarwerken",
  hoofdhuid: "/hoofdhuidverzorging",
  oncologie: "/oncologie",
  over: "/over-madena",
  contact: "/contact",
  juridisch: "/juridisch",
} as const;

/** Pagina's die onder "Oplossingen" in de navigatie vallen. */
export const servicePaths: string[] = [
  routes.haarverlies,
  routes.haarwerken,
  routes.hoofdhuid,
  routes.oncologie,
];
