import type { Metadata } from "next";
import Link from "next/link";
import { routes, site } from "@/lib/site";
import { Crumb } from "@/components/Crumb";

export const metadata: Metadata = {
  title: "Juridisch",
  description: "Privacybeleid, cookiebeleid en algemene voorwaarden van Madena.",
  alternates: { canonical: routes.juridisch },
  // Juridische pagina's hoeven niet mee te dingen in de zoekresultaten.
  robots: { index: false, follow: true },
};

export default function JuridischPage() {
  return (
    <main className="page">
      <section className="sub-hero" style={{ paddingBottom: "clamp(44px,5vw,60px)" }}>
        <div className="container">
          <div className="sub-hero-inner">
            <Crumb label="Juridisch" />
            <p className="eyebrow">Privacy · Cookies · Voorwaarden</p>
            <h1>Wat wij met uw gegevens doen.</h1>
            <p className="lead" style={{ marginBottom: 0 }}>
              Kort en in gewone taal. Heeft u een vraag over uw dossier of wil u uw gegevens laten
              verwijderen? Bel of mail ons — dat mag altijd, zonder formulier.
            </p>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: "clamp(48px,5vw,68px)" }}>
        <div className="container legal-layout">
          <nav className="legal-nav" aria-label="Juridische onderwerpen">
            <a href="#privacy">Privacybeleid</a>
            <a href="#cookies">Cookiebeleid</a>
            <a href="#voorwaarden">Algemene voorwaarden</a>
            <Link href={routes.contact}>Een vraag stellen</Link>
          </nav>

          <div className="legal-body">
            <p className="legal-updated">Laatst bijgewerkt: [datum invullen]</p>

            <section id="privacy">
              <h2>Privacybeleid</h2>
              <p>
                {site.legalName} verwerkt persoonsgegevens om u te kunnen adviseren, uw afspraak in te
                plannen en uw dossier op te volgen. Wij verkopen uw gegevens niet en gebruiken ze niet voor
                doeleinden waarvoor u geen toestemming gaf.
              </p>

              <h3>Welke gegevens wij bijhouden</h3>
              <ul>
                <li>Contactgegevens: naam, telefoonnummer, e-mailadres en desgewenst uw adres.</li>
                <li>
                  Dossiergegevens: uw voorkeuren, opmetingen, gekozen model en de onderhoudshistoriek van
                  uw haarwerk.
                </li>
                <li>Aankoop- en facturatiegegevens, voor zover wettelijk vereist om te bewaren.</li>
                <li>
                  Bij een terugbetalingsdossier: de gegevens die uw ziekenfonds nodig heeft, uitsluitend
                  met uw medeweten.
                </li>
              </ul>

              <h3>Waarom wij ze bijhouden</h3>
              <p>
                Uw dossier zorgt ervoor dat u uw verhaal niet telkens opnieuw hoeft te vertellen en dat
                elke vestiging weet welk model, welke kleur en welke pasvorm bij u horen. Zonder die
                gegevens kunnen wij geen onderhoud of vervanging leveren die klopt.
              </p>

              <h3>Hoe lang</h3>
              <p>
                Wij bewaren uw dossier zolang u klant bent en gedurende de wettelijke bewaartermijn daarna.
                Wil u eerder verwijderd worden, dan volstaat een bericht.
              </p>
              <div className="todo">
                <strong>Nog in te vullen:</strong> concrete bewaartermijnen per categorie, de identiteit
                van de verwerkingsverantwoordelijke met ondernemingsnummer, en eventuele verwerkers
                (boekhoudpakket, afsprakensysteem, nieuwsbriefdienst).
              </div>

              <h3>Uw rechten</h3>
              <p>
                U mag op elk moment inzage vragen in uw dossier, het laten corrigeren of laten verwijderen,
                en bezwaar maken tegen bepaalde verwerkingen. Een telefoontje of mail naar {site.email}{" "}
                volstaat; wij reageren binnen dertig dagen.
              </p>
              <p>
                Bent u niet tevreden over hoe wij met uw gegevens omgaan, dan kan u terecht bij de
                Gegevensbeschermingsautoriteit.
              </p>
            </section>

            <section id="cookies">
              <h2>Cookiebeleid</h2>
              <p>
                Deze website gebruikt cookies om te werken en om te begrijpen welke pagina&apos;s mensen
                nuttig vinden. U beslist zelf wat u toelaat.
              </p>
              <ul>
                <li>
                  <strong>Noodzakelijk</strong> — houden uw sessie en uw cookiekeuze bij. Deze kunnen niet
                  uitgeschakeld worden.
                </li>
                <li>
                  <strong>Statistiek</strong> — geanonimiseerde bezoekcijfers, zodat we zien welke
                  informatie ontbreekt.
                </li>
                <li>
                  <strong>Marketing</strong> — enkel wanneer u daar uitdrukkelijk toestemming voor geeft.
                </li>
              </ul>
              <p>
                U kan uw keuze op elk moment aanpassen via de cookie-instellingen onderaan de pagina, of
                door de cookies in uw browser te wissen.
              </p>
              <div className="todo">
                <strong>Nog in te vullen:</strong> de concrete cookielijst met naam, aanbieder en
                levensduur, zodra de analyse- of marketingtools gekozen zijn.
              </div>
            </section>

            <section id="voorwaarden">
              <h2>Algemene voorwaarden</h2>

              <h3>Afspraken</h3>
              <p>
                Adviesgesprekken en analyses gebeuren op afspraak. Kan u niet komen, laat het ons dan
                tijdig weten, zodat wij het moment aan iemand anders kunnen geven.
              </p>

              <h3>Bestellingen en maatwerk</h3>
              <p>
                U krijgt altijd een concrete prijs vóór er iets besteld wordt. Voor maatwerk vragen wij een
                voorschot, omdat het stuk specifiek voor u wordt gemaakt en niet doorverkocht kan worden.
                Wat u betaalt en wanneer, staat op uw bestelbon.
              </p>

              <h3>Levertijden</h3>
              <p>
                De vermelde levertijden zijn een inschatting op basis van onze ervaring. Loopt er iets uit,
                dan verwittigen wij u zelf, zonder dat u erachteraan moet bellen.
              </p>

              <h3>Herroeping en hygiëne</h3>
              <p>
                Haarwerken en pruiken zijn om hygiënische redenen uitgesloten van het herroepingsrecht
                zodra ze gedragen of aangepast zijn. Daarom laten wij u eerst uitgebreid passen. Ongeopende
                verzorgingsproducten kan u wel terugbrengen.
              </p>

              <h3>Garantie en herstel</h3>
              <p>
                Op productiefouten geldt de wettelijke garantie. Slijtage door dagelijks gebruik valt daar
                niet onder, maar herstel in ons eigen atelier is wel altijd mogelijk.
              </p>
              <div className="todo">
                <strong>Nog in te vullen:</strong> voorschotpercentage, betalingstermijn, verwijlintresten,
                garantieperiode en de bevoegde rechtbank — bij voorkeur na nazicht door uw boekhouder of
                jurist.
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
