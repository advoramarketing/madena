/**
 * Klantenreacties.
 *
 * BELANGRIJK — hier horen alleen echte reacties in. De enige quote die er nu
 * staat komt uit het aangeleverde ontwerp; er zijn er bewust geen bijverzonnen.
 * Zodra Madena er twee of drie extra aanlevert (het liefst met een voornaam,
 * dat weegt zwaarder dan "Klant"), voeg je ze hieronder toe en schakelt de
 * weergave vanzelf over naar een raster van drie.
 */
const reacties: { quote: string; naam: string }[] = [
  {
    quote:
      "Ik durfde nauwelijks nog buiten te komen. Bij Madena kreeg ik niet alleen mijn haar terug, maar ook mijn vertrouwen.",
    naam: "Klant · Madena Geel",
  },
];

export function Testimonials() {
  if (reacties.length === 0) return null;

  const enkel = reacties.length === 1;

  return (
    <section className="section-dark testimonial">
      <div className="container">
        {enkel ? (
          <>
            <blockquote>“{reacties[0].quote}”</blockquote>
            <cite>{reacties[0].naam}</cite>
          </>
        ) : (
          <>
            <div className="sec-head center">
              <p className="eyebrow center">Wat klanten zeggen</p>
              <h2>Uit de mond van mensen die hier zaten.</h2>
            </div>
            <div className="quote-grid">
              {reacties.map((r) => (
                <div key={r.naam} className="quote-card reveal">
                  <blockquote>“{r.quote}”</blockquote>
                  <cite>{r.naam}</cite>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
