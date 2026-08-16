import type { Metadata } from "next";
import Link from "next/link";
import { routes, site } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";
import { Crumb } from "@/components/Crumb";

export const metadata: Metadata = {
  title: "Haarverlies",
  description:
    "Hormonaal, erfelijk, na een behandeling of door stress: herken de oorzaak van uw haarverlies en ontdek wat er mogelijk is. Vrijblijvend adviesgesprek.",
  alternates: { canonical: routes.haarverlies },
};

const oorzaken = [
  {
    title: "Hormonen",
    body: "Schommelingen door leeftijd, zwangerschap of overgang die het haargroeiproces beïnvloeden.",
  },
  {
    title: "Erfelijk",
    body: "Erfelijke haaruitval, vaak geleidelijk en met een herkenbaar patroon binnen de familie.",
  },
  {
    title: "Na een operatie of behandeling",
    body: "Tijdelijk haarverlies als reactie van het lichaam op een medische ingreep.",
  },
  {
    title: "Stress of dieet",
    body: "Een periode van spanning, vermoeidheid of een streng dieet kan de haarcyclus verstoren.",
  },
  {
    title: "Kale plekken (alopecia)",
    body: "Plaatselijke haaruitval, soms plots opkomend, met een aanpak die per situatie verschilt.",
  },
  {
    title: "Hoofdhuid, littekens of medicatie",
    body: "Littekenweefsel of bepaalde medicatie kan de haargroei op die plek blijvend beïnvloeden.",
  },
];

const categorieen = [
  { label: "Haarwerken & pruiken", href: routes.haarwerken },
  { label: "Hoofdhuidverzorging", href: routes.hoofdhuid },
  { label: "Toupet voor mannen", href: routes.haarwerken },
  { label: "Onderhoud & herstel", href: routes.haarwerken },
  { label: "Hoofddoeken & mutsen", href: routes.oncologie },
  { label: "Verzorging & producten", href: routes.hoofdhuid },
];

export default function HaarverliesPage() {
  return (
    <main className="page">
      <section className="sub-hero dark">
        <div className="container">
          <div className="sub-hero-inner">
            <Crumb label="Haarverlies" />
            <p className="eyebrow">Waarom het gebeurt</p>
            <h1>Wat is de oorzaak van uw haarverlies?</h1>
            <p className="lead">
              Haarverlies kent uiteenlopende oorzaken. In meer dan 25 jaar hebben wij vrijwel elke situatie
              al gezien. Onze specialisten nemen rustig de tijd om naar uw verhaal te luisteren en samen
              met u de juiste weg te bepalen.
            </p>
            <div className="sub-hero-cta">
              <Link href={routes.contact} className="btn btn-light">
                Vrijblijvend adviesgesprek <ArrowRight />
              </Link>
              <a href="#oorzaken" className="btn btn-outline-light">
                Herken uw situatie
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="oorzaken">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Herken de situatie</p>
            <h2>Waar komt uw haarverlies vandaan?</h2>
            <p>
              Deze zes komen het vaakst voor. Herkent u er niets in, dan is dat geen probleem — we bekijken
              het samen.
            </p>
          </div>
          <div className="cause-grid">
            {oorzaken.map((o) => (
              <div key={o.title} className="cause-card reveal">
                <h4>{o.title}</h4>
                <p>{o.body}</p>
              </div>
            ))}
          </div>
          <div className="cause-feature reveal">
            <div>
              <h4>Tijdens of na een chemobehandeling</h4>
              <p>
                Een aparte, invoelende begeleiding voor wie tijdens of na chemotherapie een haarwerk of
                pruik zoekt — inclusief hulp bij het voorschrift en de terugbetaling.
              </p>
            </div>
            <Link href={routes.oncologie} className="btn btn-light">
              Lees hoe wij begeleiden <ArrowRight />
            </Link>
          </div>
          <p style={{ marginTop: "32px", maxWidth: "660px" }}>
            Wij stellen pas een haarwerk voor wanneer dat ook echt de beste oplossing is. Bij sommige
            oorzaken is een haarwerk helemaal niet nodig en biedt een verzorgingstraject al voldoende
            soelaas.
          </p>
        </div>
      </section>

      <section className="section-off">
        <div className="container chat-wrap">
          <div>
            <p className="eyebrow" style={{ marginBottom: "20px" }}>
              Twijfelt u?
            </p>
            <h2 style={{ fontSize: "clamp(26px,2.8vw,34px)" }}>Beschrijf gewoon wat u opmerkt.</h2>
            <p style={{ marginTop: "20px" }}>
              Herkent u uw situatie niet, of weet u niet waar te beginnen? Beschrijf in uw eigen woorden
              wat u opmerkt aan uw haar of hoofdhuid. Onze assistent denkt met u mee en verwijst u door
              naar de juiste specialist of pagina — volledig vrijblijvend.
            </p>
            <p style={{ marginTop: "16px", fontSize: "14px", color: "var(--sage-dark)" }}>
              Liever een mens aan de lijn? Bel gerust {site.phone}.
            </p>
          </div>

          {/* Nog niet aangesloten op een echte assistent: dit toont voorlopig
              alleen het voorbeeldgesprek uit de mockup. */}
          <div className="chat-card reveal">
            <div className="chat-head">
              <div className="chat-dot">M</div>
              <div>
                <strong>Madena assistent</strong>
                <span>Meestal binnen enkele seconden</span>
              </div>
            </div>
            <div className="chat-bubble">
              Hallo! Ik help u graag verder. Kan u kort beschrijven wat u opmerkt aan uw haar of hoofdhuid?
            </div>
            <div className="chat-bubble user">
              Ik verlies sinds een paar maanden opvallend veel haar bij het wassen.
            </div>
            <div className="chat-bubble">
              Dat kan verschillende oorzaken hebben. Een gesprek met onze hoofdhuidspecialist geeft hier
              het meeste duidelijkheid — zal ik een afspraak voorstellen?
            </div>
            <div className="chat-input">
              <input type="text" placeholder="Typ uw vraag..." aria-label="Typ uw vraag" disabled />
              <button aria-label="Verstuur" disabled>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Zelf verderkijken</p>
            <h2>Weet u al wat u zoekt?</h2>
          </div>
          <div className="cat-grid">
            {categorieen.map((c) => (
              <Link key={c.label} href={c.href} className="cat-card">
                <span>{c.label}</span>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Onze aanpak</p>
            <h2>Rustig, persoonlijk en zonder druk.</h2>
          </div>
          <div className="trust-row">
            <div className="trust-item reveal">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="3" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>
              <div>
                <h4>Vrijblijvend eerste contact</h4>
                <p>Een eerste kennismaking kan telefonisch of via de assistent, zonder verplichting.</p>
              </div>
            </div>
            <div className="trust-item reveal">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z" />
                </svg>
              </div>
              <div>
                <h4>Op maat gemaakt</h4>
                <p>
                  Elk advies en elk haarwerk wordt afgestemd op uw situatie, niet op een standaardformule.
                </p>
              </div>
            </div>
            <div className="trust-item reveal">
              <div className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 21s-7-4.35-9.5-8.5C.7 8.7 2.3 5 6 5c2 0 3.4 1.1 4 2 .6-.9 2-2 4-2 3.7 0 5.3 3.7 3.5 7.5C19 16.65 12 21 12 21z" />
                </svg>
              </div>
              <div>
                <h4>In vertrouwen</h4>
                <p>
                  Een discrete ruimte waar u in uw eigen tempo vragen kan stellen en beslissingen kan
                  nemen.
                </p>
              </div>
            </div>
          </div>
          <div style={{ marginTop: "42px" }}>
            <Link href={routes.contact} className="btn btn-primary">
              Plan uw adviesgesprek <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
