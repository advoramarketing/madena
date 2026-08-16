import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";
import { Crumb } from "@/components/Crumb";
import { Faq } from "@/components/Faq";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Hoofdhuidverzorging",
  description:
    "Meetbare hoofdhuidanalyse met La Biosthétique en een verzorgingstraject op basis van uw eigen resultaat. Uw tweede meting is gratis.",
  alternates: { canonical: routes.hoofdhuid },
};

const testen = [
  {
    num: "01",
    title: "Hoeveel vocht heeft mijn hoofdhuid nodig?",
    body: "Wij meten het vochtgehalte van uw hoofdhuid tot op de cel nauwkeurig. Zo weten we of ze te droog, te vet of net in balans is, en welke verzorging daadwerkelijk nodig is.",
  },
  {
    num: "02",
    title: "Is er roos, en van welk type?",
    body: "Niet elke roos is dezelfde. We brengen in kaart of het om een droge, vette of gevoelige hoofdhuid gaat, zodat de behandeling op de oorzaak inspeelt en niet enkel op het symptoom.",
  },
];

const naAnalyse = [
  {
    title: "Verdeling van vocht",
    body: "We stellen vast hoe vocht zich over uw hoofdhuid verdeelt en waar bijsturing nodig is.",
  },
  {
    title: "Bescherming van de huidbarrière",
    body: "We bekijken hoe goed uw hoofdhuid beschermd is tegen invloeden van buitenaf.",
  },
  {
    title: "Routine voor thuis",
    body: "Op basis van de resultaten stellen we een verzorging samen die u thuis kan verderzetten, met duidelijke uitleg over volgorde en frequentie.",
  },
  {
    title: "Bijsturing bij de tweede meting",
    body: "Werkt iets niet zoals verwacht, dan passen we het traject aan in plaats van hetzelfde te blijven herhalen.",
  },
];

const types = [
  {
    title: "Droge hoofdhuid",
    body: "Trekkerig, gevoelig en soms met zichtbare schilfering. Vraagt om voedende, herstellende verzorging die de beschermlaag opbouwt zonder te verzwaren.",
    signalen: [
      "Jeuk die toeneemt na het wassen",
      "Fijne, witte schilfers",
      "Gevoelig bij borstelen of föhnen",
    ],
  },
  {
    title: "Vette hoofdhuid",
    body: "Snel vet aanvoelend haar aan de wortel, vaak samen met vette roos. Vraagt om een regulerende aanpak die de talgproductie weer in balans brengt.",
    signalen: [
      "Haar dat na één dag al plat valt",
      "Gelige, plakkerige schilfers",
      "Vaker wassen helpt maar kort",
    ],
  },
];

const vragen = [
  {
    q: "Moet ik mijn haar wassen voor de analyse?",
    a: (
      <p>
        Liever niet op de dag zelf. Kom met haar dat één tot twee dagen niet gewassen is: dan meten we de
        natuurlijke toestand van uw hoofdhuid en niet het effect van uw shampoo.
      </p>
    ),
  },
  {
    q: "Ben ik verplicht om producten te kopen?",
    a: (
      <p>
        Nee. De analyse staat op zichzelf. U krijgt uw resultaten en het advies mee, en beslist zelf of en
        wanneer u ermee aan de slag gaat.
      </p>
    ),
  },
  {
    q: "Wanneer zie ik resultaat?",
    a: (
      <p>
        Voor de hoofdhuid zelf merken de meeste mensen na vier tot zes weken verschil in jeuk, schilfering
        of vetheid. Haargroei volgt trager, omdat de haarcyclus nu eenmaal in maanden werkt en niet in
        weken.
      </p>
    ),
  },
  {
    q: "Helpt dit ook bij haarverlies?",
    a: (
      <p>
        Soms wel, soms niet. Een hoofdhuid in evenwicht geeft haar de beste kans, maar bij erfelijk of
        hormonaal haarverlies is verzorging alleen niet voldoende. We zeggen u eerlijk in welke categorie
        uw situatie valt.
      </p>
    ),
  },
];

function StepCheck() {
  return (
    <div className="step-check">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    </div>
  );
}

export default function HoofdhuidPage() {
  return (
    <main className="page">
      <section className="sub-hero">
        <div className="container">
          <div className="sub-hero-inner">
            <Crumb label="Hoofdhuidverzorging" />
            <p className="eyebrow">Hoofdhuidverzorging · La Biosthétique</p>
            <h1>Een gezonde hoofdhuid, de basis voor sterk haar.</h1>
            <p className="lead">
              Wij meten de toestand van uw hoofdhuid met twee testen van La Biosthétique. Geen gokwerk en
              geen standaardpakket, maar een advies dat op uw eigen meetresultaat gebouwd is.
            </p>
            <div className="sub-hero-cta">
              <Link href={routes.contact} className="btn btn-primary">
                Boek uw hoofdhuidanalyse <ArrowRight />
              </Link>
              <a href="#analyse-vervolg" className="btn btn-outline">
                Wat er na de analyse volgt
              </a>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container two-col">
          <div>
            <p className="eyebrow" style={{ marginBottom: "18px" }}>
              Onze partner
            </p>
            <h2 style={{ fontSize: "clamp(26px,2.8vw,34px)" }}>Waarom wij met La Biosthétique werken.</h2>
          </div>
          <div>
            <p className="quote-mark">
              La Biosthétique werd in 1948 in Parijs opgericht door apotheker Marcel Combes. De naam komt
              van «bios», leven, en «esthétique», schoonheid — en dat is nog altijd het uitgangspunt.
            </p>
            <p>
              Wij kozen bewust voor deze partner omdat de producten zijn opgebouwd rond natuurlijke,
              actieve ingrediënten in plaats van agressieve synthetische stoffen. Er wordt zorgvuldig
              gewerkt, zowel in de analyse als in de behandeling zelf.
            </p>
            <p>
              De analyse en de behandelingen worden uitgevoerd door onze eigen specialisten, opgeleid door
              La Biosthétique. Zij interpreteren uw resultaten, lichten ze in begrijpelijke taal toe en
              stellen samen met u het traject op.
            </p>
            <div className="mini-stats">
              <div>
                <div className="num">1948</div>
                <div className="lbl">Opgericht in Parijs</div>
              </div>
              <div>
                <div className="num">25+ jaar</div>
                <div className="lbl">Ervaring met dit merk</div>
              </div>
              <div>
                <div className="num">Selectief</div>
                <div className="lbl">Enkel via geselecteerde partners</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Analyse op maat</p>
            <h2>Twee testen die uw hoofdhuid meetbaar maken.</h2>
            <p>
              Samen duren ze ongeveer twintig minuten. U ziet de resultaten meteen op het scherm en krijgt
              ze mee naar huis.
            </p>
          </div>
          <div className="test-grid">
            {testen.map((t) => (
              <div key={t.num} className="test-card reveal">
                <div className="test-num">{t.num}</div>
                <h4>{t.title}</h4>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: "26px" }}>
            Wat het kost
          </p>
          <div className="price-card reveal">
            <div>
              <h3>Uw tweede meting is gratis.</h3>
              <p>
                Bij uw eerste analyse betaalt u eenmalig €&nbsp;50. Komt u nadien terug om uw vooruitgang
                op te volgen? Dan is die tweede meting volledig gratis, zodat u zwart op wit ziet of het
                traject werkt.
              </p>
            </div>
            <div className="price-tag">
              <div className="amt">€ 50</div>
              <div className="sub">eenmalig · eerste analyse</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-off" id="analyse-vervolg">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Na de analyse</p>
            <h2>Wat er met uw resultaat gebeurt.</h2>
            <p>De meting is geen doel op zich. Dit is wat we ermee doen.</p>
          </div>
          <div className="step-list">
            {naAnalyse.map((s) => (
              <div key={s.title} className="step-item reveal">
                <StepCheck />
                <div>
                  <h4>{s.title}</h4>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Twee veelvoorkomende types</p>
            <h2>Niet elke hoofdhuid vraagt hetzelfde.</h2>
          </div>
          <div className="type-grid">
            {types.map((t) => (
              <div key={t.title} className="type-card reveal">
                <h4>{t.title}</h4>
                <p>{t.body}</p>
                <ul>
                  {t.signalen.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Veelgestelde vragen</p>
            <h2>Over de analyse en het traject.</h2>
          </div>
          <Faq items={vragen} />
        </div>
      </section>

      <CtaBand title="Begin met weten waar u staat." cta="Analyse boeken" secondary={null}>
        Twintig minuten meten geeft meer duidelijkheid dan maanden proberen. Uw tweede meting is bovendien
        gratis.
      </CtaBand>
    </main>
  );
}
