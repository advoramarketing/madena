import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { routes } from "@/lib/site";
import { ArrowRight, Check, Info } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { Crumb } from "@/components/Crumb";
import { Faq } from "@/components/Faq";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Haarwerken & pruiken",
  description:
    "Van een volledige pruik tot een discrete haaraanvulling. Eigen collectie, eigen atelier en vrijblijvend passen in Geel, Antwerpen en Turnhout.",
  alternates: { canonical: routes.haarwerken },
};

const collecties: {
  label: string;
  variant?: "sage" | "green";
  tagline: string;
  title: string;
  body: string;
  specs: [string, string][];
}[] = [
  {
    label: "Signature",
    tagline: "Volledig maatwerk",
    title: "Madena Signature",
    body: "Handgeknoopt op een kap die naar uw hoofdomtrek wordt gemaakt. Voor wie het haarwerk dagelijks draagt, of een gevoelige of littekenrijke hoofdhuid heeft.",
    specs: [
      ["Materiaal", "Echt haar"],
      ["Levertijd", "6 tot 10 weken"],
      ["Passen", "Drie momenten"],
    ],
  },
  {
    label: "Essentials",
    variant: "sage",
    tagline: "Confectie, op maat afgewerkt",
    title: "Madena Essentials",
    body: "Zorgvuldig geselecteerde modellen uit binnen- en buitenland, die wij bijknippen en aanpassen. Sneller beschikbaar, en vaak de beste start als u nog zoekt.",
    specs: [
      ["Materiaal", "Echt haar of mix"],
      ["Levertijd", "1 tot 3 weken"],
      ["Passen", "Direct in de winkel"],
    ],
  },
  {
    label: "Toupets",
    variant: "green",
    tagline: "Voor mannen",
    title: "Haaraanvulling & toupet",
    body: "Een gedeeltelijke aanvulling die aansluit op uw eigen haar, met een haarlijn die er natuurlijk uitziet. Discreet aangemeten in een aparte ruimte.",
    specs: [
      ["Materiaal", "Echt haar"],
      ["Levertijd", "4 tot 8 weken"],
      ["Onderhoud", "Om de 4 weken"],
    ],
  },
];

const vergelijking = [
  {
    kenmerk: "Uitstraling",
    echt: "Het meest natuurlijk, ook van dichtbij en in fel licht.",
    synth: "Natuurlijk op afstand, met een lichte glans van dichtbij.",
    mix: "Zit tussen beide in, afhankelijk van de verhouding.",
  },
  {
    kenmerk: "Stylen",
    echt: "Föhnen, krullen en steilen zoals uw eigen haar.",
    synth: "Model zit vast in het haar en komt na wassen terug.",
    mix: "Beperkt stylebaar, op lage temperatuur.",
  },
  {
    kenmerk: "Onderhoud",
    echt: "Vraagt tijd: wassen, drogen en in model brengen.",
    synth: "Het minste werk. Uitwassen en laten drogen volstaat.",
    mix: "Gemiddeld.",
  },
  {
    kenmerk: "Levensduur",
    echt: "Circa 1 tot 2 jaar bij dagelijks dragen.",
    synth: "Circa 6 tot 12 maanden bij dagelijks dragen.",
    mix: "Circa 9 tot 15 maanden.",
  },
  {
    kenmerk: "Past bij u als",
    echt: "U het dagelijks draagt en zelf wil kunnen stylen.",
    synth: "U weinig tijd wil besteden of een tweede haarwerk zoekt.",
    mix: "U natuurlijkheid wil, maar niet elke ochtend werk.",
  },
];

const stappen = [
  {
    idx: "01",
    title: "Kennismaking en advies",
    body: "We bekijken uw hoofdhuid, bespreken uw haarverlies en wat u gewend bent. Zonder verplichting en zonder tijdsdruk. Wij zeggen het ook wanneer een haarwerk (nog) niet nodig is.",
  },
  {
    idx: "02",
    title: "Passen en vergelijken",
    body: "U past verschillende modellen, lengtes en kleuren. Zo voelt u het verschil in plaats van het te moeten voorstellen. Neem gerust iemand mee.",
  },
  {
    idx: "03",
    title: "Opmeten en kleurbepaling",
    body: "We nemen uw hoofdomtrek op en stemmen de kleur af op uw eigen haar of op een foto van vroeger. Bij maatwerk maken we een afdruk van de hoofdvorm.",
  },
  {
    idx: "04",
    title: "Afwerking in het atelier",
    body: "De kap wordt aangepast, het model bijgeknipt en de haarlijn verfijnd. Dit is de stap die het verschil maakt tussen een pruik en úw haarwerk.",
  },
  {
    idx: "05",
    title: "Afhalen en leren dragen",
    body: "We tonen u hoe u het haarwerk opzet, wast en bewaart, en plannen meteen uw eerste onderhoudsbeurt in. Vragen achteraf? U belt gewoon.",
  },
];

const onderhoud = [
  "Professioneel wassen en opnieuw in model brengen",
  "Herknopen van dunner geworden zones",
  "Vervangen van elastiek, clips of tape",
  "Bijkleuren of een volledige kleurgang",
];

const vragen = [
  {
    q: "Ziet men dat ik een haarwerk draag?",
    a: (
      <>
        <p>
          Dat is bijna altijd de eerste vraag. Het antwoord hangt af van de haarlijn en de pasvorm, niet
          van de prijs. Een goed aangepaste kap en een verfijnde haarlijn maken meer verschil dan het
          duurste haar.
        </p>
        <p>
          Daarom werken wij nooit met een model rechtstreeks uit de doos: alles wordt eerst in het atelier
          aangepast.
        </p>
      </>
    ),
  },
  {
    q: "Kan ik ermee slapen, sporten of zwemmen?",
    a: (
      <p>
        Slapen met een haarwerk kan, al raden we het af voor uw beste exemplaar, omdat het sneller
        verslijt. Voor sport en zwemmen bestaan er stevigere bevestigingen en aparte modellen. We bespreken
        dit vooraf, zodat uw keuze bij uw leven past.
      </p>
    ),
  },
  {
    q: "Hoeveel kost een haarwerk?",
    a: (
      <>
        <p>
          De prijs hangt af van het materiaal, de kap en de mate van maatwerk. Confectiemodellen liggen
          aanzienlijk lager dan volledig handgeknoopt maatwerk. U krijgt altijd een concrete prijs vóór er
          iets besteld wordt — nooit achteraf een verrassing.
        </p>
        <p>
          Bij haarverlies door een medische oorzaak is er vaak een tegemoetkoming van uw ziekenfonds. Wij
          helpen u met het voorschrift en de aanvraag.
        </p>
      </>
    ),
  },
  {
    q: "Ik kocht mijn haarwerk elders. Kan ik toch bij u terecht?",
    a: (
      <p>
        Ja. Ons atelier onderhoudt en herstelt ook haarwerken die niet bij ons gekocht zijn. Breng het
        gerust mee naar een eerste afspraak, dan bekijken we samen wat er nog mogelijk is.
      </p>
    ),
  },
  {
    q: "Hoe lang duurt een eerste afspraak?",
    a: (
      <p>
        Reken op ongeveer een uur. We nemen bewust ruim de tijd, zodat u niets moet beslissen terwijl er
        iemand staat te wachten. U mag altijd iemand meebrengen.
      </p>
    ),
  },
];

export default function HaarwerkenPage() {
  return (
    <main className="page">
      <section className="sub-hero">
        <div className="container">
          <div className="sub-hero-split">
            <div>
              <Crumb label="Haarwerken & pruiken" />
              <p className="eyebrow">Haarwerken · Pruiken · Toupets</p>
              <h1>Een haarwerk dat niemand opmerkt. Behalve u.</h1>
              <p className="lead">
                Van een volledige pruik tot een discrete haaraanvulling: wij zoeken samen met u naar wat
                past bij uw hoofdhuid, uw gezicht en uw dagelijks leven. Passen kan altijd vrijblijvend.
              </p>
              <div className="sub-hero-cta">
                <Link href={routes.contact} className="btn btn-primary">
                  Vrijblijvend passen <ArrowRight />
                </Link>
                <a href="#traject" className="btn btn-outline">
                  Hoe verloopt het?
                </a>
              </div>
            </div>
            <div className="reveal">
              <Placeholder label="Pasruimte · Madena Antwerpen" />
            </div>
          </div>
        </div>
      </section>

      {/* Het menu linkt met #toupet rechtstreeks naar deze collecties, waar de
          toupetlijn bij staat. */}
      <section id="toupet">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Onze collecties</p>
            <h2>Drie lijnen, één maatstaf.</h2>
            <p>
              Welke lijn u ook kiest — alles wordt in ons atelier op maat gebracht voordat u ermee naar
              huis gaat.
            </p>
          </div>
          <div className="collection-grid">
            {collecties.map((c) => (
              <div key={c.title} className="collection-card reveal">
                <Placeholder label={c.label} variant={c.variant} />
                <div className="collection-body">
                  <p className="tagline">{c.tagline}</p>
                  <h4>{c.title}</h4>
                  <p>{c.body}</p>
                  <dl>
                    {c.specs.map(([dt, dd]) => (
                      <Fragment key={dt}>
                        <dt>{dt}</dt>
                        <dd>{dd}</dd>
                      </Fragment>
                    ))}
                  </dl>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-off">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Materiaalkeuze</p>
            <h2>Echt haar, synthetisch of een mix?</h2>
            <p>
              Er is geen beste keuze, alleen een keuze die past bij hoe vaak u het draagt en hoeveel tijd u
              eraan wil besteden. Dit zijn de verschillen zonder omwegen.
            </p>
          </div>
          <div className="compare reveal">
            <table>
              <thead>
                <tr>
                  <th scope="col">&nbsp;</th>
                  <th scope="col">Echt haar</th>
                  <th scope="col">Synthetisch</th>
                  <th scope="col">Mix</th>
                </tr>
              </thead>
              <tbody>
                {vergelijking.map((rij) => (
                  <tr key={rij.kenmerk}>
                    <th scope="row">{rij.kenmerk}</th>
                    <td>{rij.echt}</td>
                    <td>{rij.synth}</td>
                    <td>{rij.mix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="note">
            <Info />
            <span>
              Twijfelt u? Veel klanten starten met een confectiemodel en kiezen pas bij een tweede haarwerk
              voor volledig maatwerk. Dat is een prima volgorde.
            </span>
          </div>
        </div>
      </section>

      <section id="traject">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Het traject</p>
            <h2>Van eerste gesprek tot thuis dragen.</h2>
            <p>Vijf stappen, in uw tempo. U kunt op elk moment nog terug of iets anders kiezen.</p>
          </div>
          <div className="steps">
            {stappen.map((stap) => (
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

      <section className="section-off" id="onderhoud">
        <div className="container split reverse">
          <div className="split-visual reveal">
            <Placeholder label="Onderhoud & herstel" />
          </div>
          <div className="split-copy reveal">
            <p className="eyebrow">Onderhoud &amp; herstel</p>
            <h2>Een haarwerk gaat langer mee met de juiste zorg.</h2>
            <p>
              Haarwerken verslijten vooral aan de kap en de haarlijn, precies de plekken die u zelf
              moeilijk kan herstellen. Wij doen dat in eigen huis, zonder dat uw haarwerk wekenlang op reis
              moet.
            </p>
            <div className="facts">
              {onderhoud.map((f) => (
                <div key={f}>
                  <Check />
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "30px" }}>
              <Link href={routes.contact} className="btn btn-outline">
                Onderhoudsbeurt inplannen
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Veelgestelde vragen</p>
            <h2>Wat mensen ons het vaakst vragen.</h2>
          </div>
          <Faq items={vragen} />
        </div>
      </section>

      <CtaBand
        title="Kom vrijblijvend passen."
        cta="Afspraak maken"
        secondary={{ label: "Bij chemo of oncologie", href: routes.oncologie }}
      >
        Niets beslissen, gewoon eens voelen en zien. In een aparte ruimte, met de deur dicht, en zonder dat
        er iets van u verwacht wordt.
      </CtaBand>
    </main>
  );
}
