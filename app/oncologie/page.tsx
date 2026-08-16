import type { Metadata } from "next";
import Link from "next/link";
import { routes, site } from "@/lib/site";
import { ArrowRight, Info } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { Crumb } from "@/components/Crumb";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Bij chemo & oncologie",
  description:
    "Rustige begeleiding bij haarverlies door chemotherapie: een aparte ruimte, ruim de tijd en hulp bij voorschrift en terugbetaling. Kom bij voorkeur vóór uw eerste behandeling.",
  alternates: { canonical: routes.oncologie },
};

const verwachtingen = [
  {
    title: "Achter een gesloten deur",
    body: "Een aparte ruimte, niet in de winkel. Niemand kijkt mee en er staat niemand te wachten.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    title: "Breng gerust iemand mee",
    body: "Partner, kind of vriendin: een tweede paar ogen helpt vaak meer dan u denkt.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      </svg>
    ),
  },
  {
    title: "Ruim de tijd",
    body: "Reken op een uur tot anderhalf uur. Beslissen hoeft niet dezelfde dag.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

const terugbetaling = [
  {
    stap: "STAP 01",
    title: "Voorschrift van uw arts",
    body: "Vraag een voorschrift voor een haarprothese aan uw behandelend arts. Vaak regelt uw oncoloog of huisarts dit meteen bij de start van de behandeling.",
  },
  {
    stap: "STAP 02",
    title: "Wij maken het dossier op",
    body: "Bij uw afspraak vullen wij de nodige documenten in en voegen we het aankoopbewijs toe. U hoeft zelf niets uit te zoeken of samen te stellen.",
  },
  {
    stap: "STAP 03",
    title: "Indienen bij uw ziekenfonds",
    body: "U bezorgt het dossier aan uw ziekenfonds, of wij helpen u daarbij. De uitbetaling volgt daarna rechtstreeks aan u.",
  },
];

const alternatieven = [
  {
    title: "Hoofddoeken, mutsen en slaapmutsjes",
    body: "Zachte materialen zonder harde naden, ontworpen voor een gevoelige hoofdhuid. Ook voor de nacht, wanneer een haarwerk niet comfortabel is.",
    punten: ["Naadloze binnenzijde", "Ademende, koele stoffen", "In verschillende kleuren en dessins"],
  },
  {
    title: "Verzorging voor een kwetsbare hoofdhuid",
    body: "Tijdens en na de behandeling reageert uw hoofdhuid anders: droger, gevoeliger, sneller geïrriteerd. Wij adviseren milde verzorging die daarbij past.",
    punten: [
      "Parfumvrije reiniging",
      "Kalmerende verzorging",
      "Begeleiding bij het terugkomen van uw haar",
    ],
  },
];

const vragen = [
  {
    q: "Wanneer valt mijn haar uit?",
    a: (
      <p>
        Dat verschilt sterk per behandeling en per persoon. Uw behandelend arts of oncologisch
        verpleegkundige kan dit voor uw situatie het best inschatten — wij doen daar bewust geen uitspraken
        over. Wat wij wel kunnen: zorgen dat u klaar bent, wanneer het ook gebeurt.
      </p>
    ),
  },
  {
    q: "Groeit mijn haar daarna anders terug?",
    a: (
      <p>
        Bij veel mensen komt het haar aanvankelijk met een andere structuur of kleur terug, en verandert
        dat in de maanden daarna opnieuw. Wij begeleiden u ook in die tussenperiode, bijvoorbeeld met een
        kortere pruik of een aangepaste verzorging.
      </p>
    ),
  },
  {
    q: "Kan ik komen zonder dat het in de winkel opvalt?",
    a: (
      <p>
        Ja. We plannen uw afspraak in een aparte ruimte en, als u dat wenst, aan het begin of einde van de
        dag. Zeg het gewoon bij het maken van de afspraak.
      </p>
    ),
  },
  {
    q: "Moet ik meteen beslissen?",
    a: (
      <p>
        Nee. U mag rustig thuis nadenken, terugkomen, of eerst iemand meebrengen voor een tweede mening.
        Wij bestellen pas iets wanneer u daar zelf klaar voor bent.
      </p>
    ),
  },
];

export default function OncologiePage() {
  return (
    <main className="page">
      <section className="sub-hero">
        <div className="container">
          <div className="sub-hero-split">
            <div>
              <Crumb label="Bij chemo & oncologie" />
              <p className="eyebrow">Begeleiding bij chemotherapie</p>
              <h1>U hoeft dit er niet ook nog bij te regelen.</h1>
              <p className="lead">
                Wie een behandeling voor de boeg heeft, heeft al genoeg aan het hoofd. Wij nemen het
                zoeken, passen en papierwerk van u over — in een aparte ruimte, op een moment dat het u
                past.
              </p>
              <div className="sub-hero-cta">
                <Link href={routes.contact} className="btn btn-primary">
                  Afspraak in alle rust <ArrowRight />
                </Link>
                <a href={site.phoneHref} className="btn btn-outline">
                  {site.phone}
                </a>
              </div>
            </div>
            <div className="reveal">
              <Placeholder label="Aparte adviesruimte" variant="sage" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="split">
            <div className="split-copy reveal">
              <p className="eyebrow">Het belangrijkste advies</p>
              <h2>Kom bij voorkeur vóór uw eerste behandeling.</h2>
              <p>
                Dat klinkt vroeg, en dat is het ook. Maar het is het beste moment: uw eigen haar is er dan
                nog. Wij kunnen de kleur, de val en de lengte dan rechtstreeks aflezen in plaats van te
                werken met een foto of een herinnering.
              </p>
              <p>
                Bovendien heeft u dan de tijd om rustig te kiezen. Wie pas komt wanneer het haar al
                uitvalt, moet vaak beslissen op een moment dat het emotioneel het zwaarst weegt.
              </p>
              <p>
                Kon u niet eerder komen? Dat is geen probleem. Breng dan een foto mee van hoe u uw haar
                droeg — ook daarmee komen we ver.
              </p>
            </div>
            <div className="split-visual reveal">
              <Placeholder label="Kleurbepaling" />
            </div>
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Wat u kan verwachten</p>
            <h2>Een afspraak die anders verloopt dan gewoonlijk.</h2>
            <p>
              We plannen deze afspraken bewust ruimer in en, indien u dat wenst, buiten de drukste uren.
            </p>
          </div>
          <div className="trust-row">
            {verwachtingen.map((v) => (
              <div key={v.title} className="trust-item reveal">
                <div className="ic">{v.icon}</div>
                <div>
                  <h4>{v.title}</h4>
                  <p>{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Terugbetaling</p>
            <h2>Het papierwerk regelen wij mee.</h2>
            <p>
              Bij haarverlies door een medische behandeling voorziet de ziekteverzekering in een
              tegemoetkoming voor een haarprothese. Uw ziekenfonds kan daar bovenop nog een aanvulling
              geven. Zo verloopt het.
            </p>
          </div>
          <div className="refund-grid">
            {terugbetaling.map((t) => (
              <div key={t.stap} className="refund-card reveal">
                <span className="rnum">{t.stap}</span>
                <h4>{t.title}</h4>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
          <div className="note">
            <Info />
            <span>
              Bedragen en voorwaarden verschillen per ziekenfonds en worden periodiek aangepast. Vraag ons
              gerust naar de actuele stand van zaken — wij zoeken het voor u na vóór u iets beslist.
            </span>
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Naast een haarwerk</p>
            <h2>Ook voor de dagen dat u iets anders wil.</h2>
            <p>
              Niet iedereen draagt een haarwerk van &apos;s ochtends tot &apos;s avonds. Voor thuis, de
              nacht of een warme dag hebben we alternatieven.
            </p>
          </div>
          <div className="type-grid">
            {alternatieven.map((a) => (
              <div key={a.title} className="type-card reveal">
                <h4>{a.title}</h4>
                <p>{a.body}</p>
                <ul>
                  {a.punten.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Veelgestelde vragen</p>
            <h2>Wat mensen ons vaak vragen.</h2>
          </div>
          <Faq items={vragen} />
        </div>
      </section>

      {/* Hier staat de telefoon bewust vooraan: bellen is voor deze doelgroep
          de laagste drempel. */}
      <section className="tight">
        <div className="container">
          <div className="cta-band reveal">
            <div>
              <h2>Bel gerust, ook als u nog niets zeker weet.</h2>
              <p>
                Een telefoontje verplicht u tot niets. Vaak helpt het al om even te horen hoe het praktisch
                verloopt.
              </p>
            </div>
            <div className="actions">
              <a href={site.phoneHref} className="btn btn-light">
                {site.phone} bellen
              </a>
              <Link href={routes.contact} className="btn btn-outline-light">
                Afspraak maken
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
