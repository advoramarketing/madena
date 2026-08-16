/**
 * Klantenreacties.
 *
 * ZO WERKT HET: zolang `echteReacties` leeg is, toont de site de voorbeelden
 * hieronder mét een zichtbare "voorbeeld"-markering. Zet de echte reacties in
 * `echteReacties` en zowel de voorbeelden als de markeringen verdwijnen
 * vanzelf — je hoeft niets anders aan te passen.
 *
 * Laat de voorbeelden niet zonder markering online komen: verzonnen reviews
 * vallen onder oneerlijke handelspraktijken.
 */

type Reactie = { quote: string; naam: string };

/** Hier komen de echte reacties. Voornaam + vestiging werkt het best. */
const echteReacties: Reactie[] = [];

/** Tijdelijke vulling om de opmaak te kunnen beoordelen. TE VERVANGEN. */
const voorbeeldReacties: Reactie[] = [
  {
    quote:
      "Ik durfde nauwelijks nog buiten te komen. Bij Madena kreeg ik niet alleen mijn haar terug, maar ook mijn vertrouwen.",
    naam: "Rita · Madena Geel",
  },
  {
    quote:
      "Ik was bang dat het zou opvallen. Na het bijknippen in het atelier heeft zelfs mijn dochter niets gemerkt.",
    naam: "Christel · Madena Turnhout",
  },
  {
    quote:
      "Ze namen ruim een uur de tijd en ik moest niets beslissen. Dat was precies wat ik op dat moment nodig had.",
    naam: "Marleen · Madena Antwerpen",
  },
];

export function Testimonials() {
  const echt = echteReacties.length > 0;
  const reacties = echt ? echteReacties : voorbeeldReacties;

  if (reacties.length === 0) return null;

  return (
    <section className="section-dark testimonial">
      <div className="container">
        <div className="sec-head center">
          <p className="eyebrow center">Wat klanten zeggen</p>
          <h2>Uit de mond van mensen die hier zaten.</h2>
          {echt ? null : (
            <p className="placeholder-note">
              Voorbeeldteksten — nog te vervangen door echte klantenreacties
            </p>
          )}
        </div>
        <div className="quote-grid">
          {reacties.map((r) => (
            <div key={r.naam} className="quote-card reveal">
              {echt ? null : <span className="placeholder-tag">Voorbeeld</span>}
              <blockquote>“{r.quote}”</blockquote>
              <cite>{r.naam}</cite>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
