import Link from "next/link";
import { routes, site } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { CtaBand } from "@/components/CtaBand";

const paden = [
  {
    tone: "light",
    eyebrow: "Verzorging",
    title: "Ik wil de conditie van mijn haar en hoofdhuid verbeteren",
    body: "Een hoofdhuid in evenwicht is de basis voor sterk haar. Meetbare analyse en verzorging met La Biosthétique, afgestemd op uw resultaat.",
    link: { href: routes.hoofdhuid, label: "Naar hoofdhuidverzorging" },
  },
  {
    tone: "dark",
    eyebrow: "Haarverlies",
    title: "Ik zoek een oplossing voor mijn haarverlies",
    body: "Haarwerken, pruiken of een eerste advies op maat. Wij begeleiden u stap voor stap naar de juiste keuze, zonder druk.",
    link: { href: routes.haarverlies, label: "Herken uw situatie" },
  },
  {
    tone: "light",
    eyebrow: "Oncologie",
    title: "Ik sta voor of in een chemobehandeling",
    body: "Een aparte, rustige begeleiding — het liefst nog vóór uw eerste behandeling. Inclusief hulp bij het voorschrift en de terugbetaling.",
    link: { href: routes.oncologie, label: "Bekijk deze begeleiding" },
  },
];

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Haarverlies · Hoofdhuid · Haarwerken</p>
            <h1>
              Uw haar en hoofdhuid, in <em>vertrouwde</em> handen.
            </h1>
            <p className="lead">
              U hoeft niet zelf uit te zoeken welke oplossing bij uw situatie past. Wij luisteren naar uw
              verhaal, brengen uw haar en hoofdhuid in kaart en begeleiden u naar de juiste aanpak — in uw
              eigen tempo.
            </p>
            <div className="hero-cta">
              <Link href={routes.contact} className="btn btn-primary">
                Plan een gesprek <ArrowRight />
              </Link>
              <a href="#vertrekpunt" className="btn btn-outline">
                Waar begin ik?
              </a>
            </div>
            <div className="hero-meta">
              <span className="dots">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span>Een team van specialisten, drie vestigingen in de Kempen en Antwerpen</span>
            </div>
          </div>
          <div className="hero-visual">
            <Placeholder label="Madena Geel · adviesruimte" labelTop />
            <div className="hero-badge">
              <div className="n">25 jaar</div>
              <div className="t">ervaring met haarwerken, pruiken en hoofdhuidzorg</div>
            </div>
          </div>
        </div>
      </section>

      <div className="stat-bar">
        <div className="container stat-grid">
          <div className="reveal">
            <div className="num">Eigen atelier</div>
            <div className="lbl">Ontwerp, herstel en onderhoud in eigen huis</div>
          </div>
          <div className="reveal">
            <div className="num">3 vestigingen</div>
            <div className="lbl">Geel, Antwerpen en Turnhout</div>
          </div>
          <div className="reveal">
            <div className="num">Eén dossier</div>
            <div className="lbl">Uw traject volgt u mee naar elke locatie</div>
          </div>
        </div>
      </div>

      <section id="vertrekpunt">
        <div className="container">
          <div className="head-row">
            <div className="sec-head">
              <p className="eyebrow">Waar begint u?</p>
              <h2>Kies uw vertrekpunt.</h2>
              <p>
                Drie wegen, één team. Weet u het nog niet? Begin gerust met een gesprek — wij wijzen u de
                juiste richting.
              </p>
            </div>
            <Link href={routes.contact} className="link-arrow">
              Liever meteen bellen <ArrowRight />
            </Link>
          </div>
          <div className="path-grid">
            {paden.map((pad) => (
              <div key={pad.eyebrow} className={`path-card ${pad.tone} reveal`}>
                <p className="eyebrow">{pad.eyebrow}</p>
                <h3>{pad.title}</h3>
                <p>{pad.body}</p>
                <Link
                  href={pad.link.href}
                  className={pad.tone === "dark" ? "link-arrow invert" : "link-arrow"}
                >
                  {pad.link.label} <ArrowRight />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Waarom Madena</p>
            <h2>Van eerste advies tot opvolging: één team regelt het voor u.</h2>
            <p>
              U hoeft niet zelf uit te zoeken welke oplossing bij u past, of waar u terechtkunt voor
              aanpassingen en onderhoud. Met een eigen collectie en een eigen atelier houden wij het
              volledige traject binnen Madena.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card reveal">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" />
                  <circle cx="12" cy="9" r="2.4" />
                </svg>
              </div>
              <h4>Specialisten in hun vak</h4>
              <p>
                Ons team werkt elke dag met haar, hoofdhuid en haarwerken. Voor ons is dat geen
                bijkomstigheid maar het vak zelf, met binnen het team elk een eigen specialisatie.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <h4>Een eigen collectie</h4>
              <p>
                Madena ontwerpt een eigen collectie vanuit 25 jaar praktijkervaring. Waar nodig vullen we
                aan met confectiehaarwerken uit binnen- en buitenland, geselecteerd door onze eigen
                specialisten.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </div>
              <h4>Een eigen atelier</h4>
              <p>
                Wij ontwerpen, herstellen en onderhouden haarwerken in eigen huis. Zo houden we kwaliteit
                én levertijd volledig in eigen hand.
              </p>
              <div className="badge-made">
                <span className="dot">🇧🇪</span> Atelier in Antwerpen
              </div>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
                </svg>
              </div>
              <h4>Wij weten wie u bent</h4>
              <p>
                Uw dossier, voorkeuren en traject blijven bewaard doorheen elk bezoek. U begint nooit
                opnieuw bij nul, ongeacht welke vestiging u bezoekt.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-dark testimonial">
        <div className="container">
          <blockquote>
            “Ik durfde nauwelijks nog buiten te komen. Bij Madena kreeg ik niet alleen mijn haar terug,
            maar ook mijn vertrouwen.”
          </blockquote>
          <cite>Klant · Madena Geel</cite>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="split">
            <div className="split-visual reveal">
              <Placeholder label="Het atelier" variant="sage" />
            </div>
            <div className="split-copy reveal">
              <p className="eyebrow">Het atelier</p>
              <h2>Waar een haarwerk uw haarwerk wordt.</h2>
              <p>
                Een haarwerk uit de doos past zelden meteen. In ons eigen atelier passen we de kap aan uw
                hoofdomtrek aan, knippen we het model bij en stemmen we de kleur af op wat u gewend bent.
              </p>
              <p>
                Daardoor blijft ook het onderhoud bij ons: wassen, herstellen, opnieuw knopen of een nieuwe
                kleurgang. U hoeft nergens anders te zijn.
              </p>
              <div className="facts">
                <div>
                  <Check />
                  <span>Maatwerk op uw hoofdomtrek, ook bij een gevoelige hoofdhuid</span>
                </div>
                <div>
                  <Check />
                  <span>Herstellingen en herknoping in eigen huis, zonder verzendtijd</span>
                </div>
                <div>
                  <Check />
                  <span>Ook voor haarwerken die u elders kocht</span>
                </div>
              </div>
              <div style={{ marginTop: "30px" }}>
                <Link href={routes.haarwerken} className="link-arrow">
                  Bekijk haarwerken &amp; pruiken <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="head-row">
            <div className="sec-head">
              <p className="eyebrow">Drie vestigingen in Vlaanderen</p>
              <h2>Altijd een Madena in de buurt.</h2>
            </div>
            <Link href={routes.contact} className="link-arrow">
              Alle openingsuren <ArrowRight />
            </Link>
          </div>
          <div className="loc-grid">
            {site.locations.map((loc) => (
              <div key={loc.name} className="loc-card reveal">
                <Placeholder label={loc.city} />
                <div className="loc-body">
                  <h4>{loc.city}</h4>
                  <p className="addr">{loc.address}</p>
                  <p className="hrs">{site.hours.short}</p>
                  <Link href={routes.contact} className="link-arrow">
                    Bekijk locatie <ArrowRight />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Nog geen idee wat u nodig heeft?">
        Dat hoeft ook niet. Kom langs voor een vrijblijvend adviesgesprek — we bekijken samen wat er speelt
        en wat zinvol is. U beslist daarna pas.
      </CtaBand>
    </main>
  );
}
