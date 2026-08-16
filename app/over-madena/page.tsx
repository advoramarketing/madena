import type { Metadata } from "next";
import { routes } from "@/lib/site";
import { Placeholder } from "@/components/Placeholder";
import { Crumb } from "@/components/Crumb";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Over Madena",
  description:
    "25 jaar haarwerken, hoofdhuidzorg en een eigen atelier. Hoe Madena groeide van één werktafel in Geel naar drie vestigingen in Vlaanderen.",
  alternates: { canonical: routes.over },
};

const waarden = [
  {
    num: "01",
    title: "Eerst luisteren, dan pas voorstellen",
    body: "Wij beginnen nooit met een product. Eerst willen we weten wat er speelt, hoe lang al, en wat u zelf belangrijk vindt. Soms eindigt zo'n gesprek met de conclusie dat u niets nodig heeft.",
  },
  {
    num: "02",
    title: "Geen verkoop onder druk",
    body: "U krijgt een duidelijke prijs voordat er iets besteld wordt, en u mag daar rustig over nadenken. Wij bellen u niet achterna.",
  },
  {
    num: "03",
    title: "Wij blijven bereikbaar na de aankoop",
    body: "Onderhoud, herstel en bijsturen horen erbij. Een haarwerk is geen eenmalige aankoop maar iets waar u jaren mee verder moet.",
  },
];

const mijlpalen = [
  {
    jaar: "2000",
    title: "Het eerste atelier",
    body: "Madena start in Geel als atelier voor haarwerken op maat, met een handvol klanten en één werktafel.",
  },
  {
    jaar: "2008",
    title: "Samenwerking met La Biosthétique",
    body: "Hoofdhuidanalyse en verzorging worden een vast onderdeel van het aanbod, naast haarwerken.",
  },
  {
    jaar: "2014",
    title: "Vestiging in Turnhout",
    body: "Een tweede locatie, zodat klanten uit de Kempen niet langer hoeven te reizen voor onderhoud.",
  },
  {
    jaar: "2019",
    title: "Vestiging in Antwerpen",
    body: "Het atelier verhuist mee naar Antwerpen en wordt uitgebreid met ruimte voor herstellingen en herknoping.",
  },
  {
    jaar: "Vandaag",
    title: "Eén dossier, drie locaties",
    body: "Uw traject volgt u mee naar elke vestiging. U vertelt uw verhaal één keer.",
  },
];

const team: { plaats: string; variant?: "sage"; functie: string; rol: string }[] = [
  { plaats: "Geel", functie: "Haarwerkspecialist", rol: "Maatwerk & aanmeten" },
  {
    plaats: "Antwerpen",
    variant: "sage",
    functie: "Atelierverantwoordelijke",
    rol: "Knopen, herstel & kleur",
  },
  { plaats: "Turnhout", functie: "Hoofdhuidspecialist", rol: "Analyse & verzorgingstrajecten" },
  {
    plaats: "Alle vestigingen",
    variant: "sage",
    functie: "Onthaal & begeleiding",
    rol: "Afspraken & terugbetalingsdossiers",
  },
];

export default function OverPage() {
  return (
    <main className="page">
      <section className="sub-hero">
        <div className="container">
          <div className="sub-hero-inner">
            <Crumb label="Over Madena" />
            <p className="eyebrow">Over Madena</p>
            <h1>Wij doen dit al 25 jaar. En nog altijd met de deur dicht.</h1>
            <p className="lead">
              Madena begon als een klein atelier voor haarwerken en groeide uit tot drie vestigingen. Wat
              niet veranderde: de tijd die we nemen, en het feit dat u nooit tegen een onbekende hoeft te
              vertellen wat er aan de hand is.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="container two-col">
          <div>
            <p className="eyebrow" style={{ marginBottom: "18px" }}>
              Ons verhaal
            </p>
            <h2 style={{ fontSize: "clamp(26px,2.8vw,34px)" }}>
              Begonnen aan de kappersstoel, gebleven aan de werktafel.
            </h2>
          </div>
          <div>
            <p className="quote-mark">
              Een haarwerk verkopen is eenvoudig. Iemand het gevoel geven dat het van haar is, is het
              eigenlijke vak.
            </p>
            <p>
              Madena ontstond vanuit de vaststelling dat mensen met haarverlies van het kastje naar de muur
              werden gestuurd: een kapper voor het knippen, een leverancier voor het haarwerk, een derde
              partij voor herstellingen, en nergens iemand die het geheel overzag.
            </p>
            <p>
              Wij besloten alles onder één dak te brengen. Advies, aanmeten, atelier, onderhoud en
              opvolging — bij dezelfde mensen, in hetzelfde dossier. Dat is nog steeds de kern van hoe we
              werken.
            </p>
            <div className="mini-stats">
              <div>
                <div className="num">25+ jaar</div>
                <div className="lbl">In het vak</div>
              </div>
              <div>
                <div className="num">3</div>
                <div className="lbl">Vestigingen in Vlaanderen</div>
              </div>
              <div>
                <div className="num">1</div>
                <div className="lbl">Atelier, in eigen beheer</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Waar we op letten</p>
            <h2>Drie dingen waar wij niet van afwijken.</h2>
          </div>
          <div className="values">
            {waarden.map((w) => (
              <div key={w.num} className="value-card reveal">
                <span className="vnum">{w.num}</span>
                <h4>{w.title}</h4>
                <p>{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Mijlpalen</p>
            <h2>Hoe Madena groeide.</h2>
          </div>
          <div className="timeline">
            {mijlpalen.map((m) => (
              <div key={m.jaar} className="tl-row reveal">
                <div className="tl-year">{m.jaar}</div>
                <div className="tl-body">
                  <h4>{m.title}</h4>
                  <p>{m.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="head-row">
            <div className="sec-head">
              <p className="eyebrow">Het team</p>
              <h2>De mensen die u zult zien.</h2>
              <p>
                Elk teamlid heeft een eigen specialisatie. U wordt gekoppeld aan de persoon die het best
                bij uw vraag past.
              </p>
            </div>
          </div>
          <div className="team-grid">
            {team.map((t) => (
              <div key={t.functie} className="team-card reveal">
                <Placeholder label={t.plaats} variant={t.variant} />
                <h4>{t.functie}</h4>
                <p className="role">{t.rol}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Kom eens langs." cta="Afspraak maken" secondary={null}>
        De beste manier om te weten of we bij u passen, is een kwartier praten. Dat kost u niets.
      </CtaBand>
    </main>
  );
}
