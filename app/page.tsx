import Link from "next/link";
import { prijzen, routes, site } from "@/lib/site";
import { ArrowRight, Check, Info } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { CtaBand } from "@/components/CtaBand";
import { Testimonials } from "@/components/Testimonials";

// De kaarten benoemen de klacht in de woorden van de bezoeker, niet de dienst
// in de woorden van Madena. Elk pad leidt naar precies één pagina, zodat er
// geen twijfel ontstaat over welke kaart de juiste is.
const klachten = [
  {
    tone: "dark",
    eyebrow: "Haarverlies",
    title: "Mijn haar wordt dunner of valt uit",
    body: "Hormonaal, erfelijk, na een behandeling of door stress. Wij zoeken eerst uit waar het vandaan komt, en pas daarna wat eraan te doen is.",
    link: { href: routes.haarverlies, label: "Herken de oorzaak" },
  },
  {
    tone: "light",
    eyebrow: "Hoofdhuid",
    title: "Ik heb jeuk, roos of een gevoelige hoofdhuid",
    body: "Een meetbare analyse van uw hoofdhuid in ongeveer twintig minuten, en een verzorging die op uw eigen resultaat gebouwd is.",
    link: { href: routes.hoofdhuid, label: "Naar de analyse" },
  },
  {
    tone: "light",
    eyebrow: "Oncologie",
    title: "Ik krijg binnenkort chemo, of ben ermee bezig",
    body: "Kom bij voorkeur vóór uw eerste behandeling, dan is uw eigen haar er nog. Wij regelen ook het voorschrift en de terugbetaling mee.",
    link: { href: routes.oncologie, label: "Bekijk de begeleiding" },
  },
  {
    tone: "light",
    eyebrow: "Haarwerken",
    title: "Ik draag al een haarwerk of zoek een nieuw",
    body: "Passen, aanmeten, herstellen of opnieuw knopen — in ons eigen atelier. Ook voor haarwerken die u ergens anders kocht.",
    link: { href: routes.haarwerken, label: "Bekijk haarwerken" },
  },
];

const verloop = [
  {
    idx: "01",
    title: "U belt of stuurt een bericht",
    body: "Wij nemen altijd eerst even op om uw situatie in te schatten. Zo komt u niet bij het verkeerde loket terecht en weet u vooraf wat u kan verwachten.",
  },
  {
    idx: "02",
    title: "Een gesprek met de deur dicht",
    body: "In een aparte ruimte, niet in de winkel. Reken op een uur, en breng gerust iemand mee. Er staat niemand te wachten.",
  },
  {
    idx: "03",
    title: "U beslist thuis, niet ter plaatse",
    body: "U krijgt een concrete prijs mee en denkt er rustig over na. Wij bestellen pas iets wanneer u daar zelf klaar voor bent, en bellen u niet achterna.",
  },
];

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
              U hoeft niet zelf uit te zoeken welke oplossing bij uw situatie past. Vertel wat u opmerkt —
              wij brengen uw haar en hoofdhuid in kaart en begeleiden u naar de juiste aanpak, in uw eigen
              tempo.
            </p>
            <div className="hero-cta">
              <Link href={routes.contact} className="btn btn-primary">
                Plan een gesprek <ArrowRight />
              </Link>
              <a href="#klachten" className="btn btn-outline">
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

      {/* Het belangrijkste blok van de site: hier vindt de bezoeker zichzelf
          terug. Staat daarom meteen onder de hero. */}
      <section id="klachten" className="section-off tight">
        <div className="container">
          <div className="head-row">
            <div className="sec-head">
              <p className="eyebrow">Waar herkent u zich in?</p>
              <h2>Wat merkt u zelf?</h2>
              <p>
                Kies wat het dichtst bij uw situatie ligt. Herkent u er niets in, of twijfelt u tussen
                twee? Bel gerust — dan zoeken we het samen uit.
              </p>
            </div>
            <a href={site.phoneHref} className="link-arrow">
              Liever meteen bellen <ArrowRight />
            </a>
          </div>
          <div className="path-grid four">
            {klachten.map((k) => (
              <div key={k.eyebrow} className={`path-card ${k.tone} reveal`}>
                <p className="eyebrow">{k.eyebrow}</p>
                <h3>{k.title}</h3>
                <p>{k.body}</p>
                <Link
                  href={k.link.href}
                  className={k.tone === "dark" ? "link-arrow invert" : "link-arrow"}
                >
                  {k.link.label} <ArrowRight />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Zo verloopt het</p>
            <h2>Wat er gebeurt als u contact opneemt.</h2>
            <p>
              De meeste mensen stellen dat eerste telefoontje uit omdat ze niet weten wat hen te wachten
              staat. Daarom zetten we het gewoon op een rij.
            </p>
          </div>
          <div className="steps">
            {verloop.map((stap) => (
              <div key={stap.idx} className="step-row reveal">
                <div className="idx">{stap.idx}</div>
                <div className="body">
                  <h4>{stap.title}</h4>
                  <p>{stap.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Wat het kost</p>
            <h2>Geen verrassingen achteraf.</h2>
            <p>
              U krijgt altijd een concrete prijs vóór er iets besteld wordt. En bij haarverlies door een
              medische oorzaak betaalt u zelden het volle bedrag.
            </p>
          </div>
          <div className="cost-grid">
            <div className="info-card reveal">
              <h4>Adviesgesprek</h4>
              <p>Rustig doorpraten over uw situatie, zonder verplichting en met ruim de tijd.</p>
              <div className="bedrag">{prijzen.adviesgesprek.bedrag}</div>
            </div>
            <div className="info-card reveal">
              <h4>Hoofdhuidanalyse</h4>
              <p>Twee metingen, resultaat meteen op het scherm. Uw tweede meting is gratis.</p>
              <div className="bedrag">{prijzen.hoofdhuidanalyse.bedrag}</div>
            </div>
            <div className="info-card reveal">
              {prijzen.confectie.voorlopig ? (
                <span className="placeholder-tag">Voorlopig bedrag</span>
              ) : null}
              <h4>Haarwerken &amp; pruiken</h4>
              <p>
                De prijs hangt af van het materiaal, de kap en de mate van maatwerk. U krijgt altijd een
                concrete prijs vóór er iets besteld wordt.
              </p>
              <div className="bedrag">{prijzen.confectie.bedrag}</div>
              <p className="bedrag-sub">
                Confectie, op maat afgewerkt. Volledig handgeknoopt maatwerk {prijzen.maatwerk.bedrag}.
              </p>
            </div>
          </div>
          <div className="note">
            <Info />
            <span>
              Bij haarverlies door een medische behandeling voorziet de ziekteverzekering een
              tegemoetkoming voor een haarprothese, vaak aangevuld door uw ziekenfonds. Wij vullen de
              documenten in en voegen het aankoopbewijs toe.{" "}
              <Link href={routes.oncologie} style={{ textDecoration: "underline" }}>
                Zo verloopt de terugbetaling
              </Link>
              .
            </span>
          </div>
        </div>
      </section>

      <div className="stat-bar">
        <div className="container stat-grid">
          <div className="reveal">
            <div className="num">Eigen atelier</div>
            <div className="lbl">Herstel en aanpassingen in eigen huis, zonder verzendtijd</div>
          </div>
          <div className="reveal">
            <div className="num">3 vestigingen</div>
            <div className="lbl">Geel, Antwerpen en Turnhout</div>
          </div>
          <div className="reveal">
            <div className="num">Eén dossier</div>
            <div className="lbl">U vertelt uw verhaal één keer, elke vestiging weet het</div>
          </div>
        </div>
      </div>

      <section>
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
              <h4>Werken met La Biosthétique</h4>
              <p>
                Onze hoofdhuidanalyses en verzorging gebeuren met La Biosthétique, sinds 1948 in Parijs en
                enkel verkrijgbaar via geselecteerde partners. Onze specialisten zijn er door opgeleid.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />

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
                <Link href={`${routes.haarwerken}#onderhoud`} className="link-arrow">
                  Bekijk onderhoud &amp; herstel <ArrowRight />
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
