import type { Metadata } from "next";
import { routes, site } from "@/lib/site";
import { ArrowRight, Mail, Phone } from "@/components/Icons";
import { Crumb } from "@/components/Crumb";
import { Faq } from "@/components/Faq";
import { BookingPicker } from "@/components/BookingPicker";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact & afspraak",
  description:
    "Drie vestigingen, één telefoonnummer. Plan uw hoofdhuidanalyse of vrijblijvend adviesgesprek in Geel, Antwerpen of Turnhout.",
  alternates: { canonical: routes.contact },
};

const vragen = [
  {
    q: "Moet ik een afspraak maken?",
    a: (
      <p>
        Voor korte vragen of om producten af te halen bent u ook zonder afspraak welkom. Voor advies over
        haarwerken of een hoofdhuidanalyse werken we uitsluitend op afspraak, zodat er altijd iemand vrij
        is die de tijd voor u kan nemen.
      </p>
    ),
  },
  {
    q: "Kan ik iemand meebrengen?",
    a: (
      <p>
        Graag zelfs. Veel mensen vinden het prettig om een tweede mening bij zich te hebben bij het passen.
        Er is plaats voor één of twee begeleiders.
      </p>
    ),
  },
  {
    q: "Is er parking?",
    a: (
      <p>
        Bij elke vestiging is er parkeergelegenheid in de directe omgeving. In Antwerpen raden we de
        nabijgelegen ondergrondse parking aan; bel ons gerust vooraf voor de beste route.
      </p>
    ),
  },
  {
    q: "Kan ik mijn afspraak verzetten?",
    a: (
      <p>
        Uiteraard. Een telefoontje of mail volstaat. We vragen enkel om het zo vroeg mogelijk te laten
        weten, zodat we het moment aan iemand anders kunnen geven.
      </p>
    ),
  },
];

export default function ContactPage() {
  return (
    <main className="page">
      <section className="contact-hero">
        <div className="container">
          <div className="contact-hero-top">
            <div>
              <Crumb label="Contact & afspraak" />
              <p className="eyebrow">Contact · Afspraak maken</p>
              <h1 style={{ fontSize: "clamp(32px,4vw,46px)" }}>Drie vestigingen, één telefoonnummer.</h1>
              <p className="lead" style={{ marginTop: "14px", marginBottom: 0, maxWidth: "560px" }}>
                Bel ons, mail ons of plan hieronder meteen uw afspraak. Wij nemen altijd eerst even op om
                uw situatie in te schatten.
              </p>
            </div>
            <div className="actions">
              <a href="#book" className="btn btn-primary">
                Afspraak plannen <ArrowRight />
              </a>
              <a href={site.phoneHref} className="btn btn-outline">
                {site.phone}
              </a>
            </div>
          </div>
          <div className="contact-info-grid">
            <div className="info-card">
              <h4>Openingsuren</h4>
              <p>
                {site.hours.lines.map((regel, i) => (
                  <span key={regel}>
                    {regel}
                    {i < site.hours.lines.length - 1 ? <br /> : null}
                  </span>
                ))}
              </p>
            </div>
            <div className="info-card">
              <h4>Bereikbaarheid</h4>
              <p>
                Alle vestigingen liggen op wandelafstand van het centrum, met parking in de directe
                omgeving.
              </p>
            </div>
            <div className="info-card">
              <h4>Wat u kan verwachten</h4>
              <p>
                Een rustig, persoonlijk gesprek in een aparte ruimte, zonder tijdsdruk en zonder
                verplichting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Plaatshouder voor de echte kaart; die komt er later bij. */}
      <div className="container">
        <div className="map-block ph">
          <span className="map-pin" style={{ left: "31%", top: "44%" }} />
          <span className="map-pin" style={{ left: "52%", top: "58%" }} />
          <span className="map-pin" style={{ left: "68%", top: "36%" }} />
          <span className="ph-label">{site.locations.map((l) => l.city).join(" · ")}</span>
        </div>
      </div>

      <section id="book">
        <div className="container">
          <div className="book-head">
            <p className="eyebrow">Afspraak maken</p>
            <h2>Kies uw vertrekpunt en uw vestiging.</h2>
            <p>
              Wij bellen u altijd eerst even op. Zo kunnen we uw situatie op voorhand inschatten en sturen
              we u niet naar het verkeerde loket.
            </p>
          </div>
          <BookingPicker />
        </div>
      </section>

      <section className="section-off" id="contactform">
        <div className="container">
          <div className="form-grid">
            <div className="form-box">
              <h3>Liever eerst een bericht?</h3>
              <ContactForm />
            </div>
            <div className="contact-side">
              <h4>Rechtstreeks contact</h4>
              <div className="row">
                <Phone />
                <a href={site.phoneHref}>{site.phone} · alle werkdagen</a>
              </div>
              <div className="row">
                <Mail />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </div>
              <hr />
              <h4>Onze vestigingen</h4>
              {site.locations.map((loc) => (
                <span key={loc.name} className="loc-line">
                  {loc.name}
                  <span>
                    {loc.address}
                    {"note" in loc && loc.note ? ` · ${loc.note}` : ""}
                  </span>
                </span>
              ))}
              <hr />
              <p>
                Komt u voor een gesprek over haarverlies of een behandeling? Vermeld dat gerust bij het
                maken van uw afspraak, dan reserveren we een aparte ruimte voor u.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Voor uw bezoek</p>
            <h2>Praktisch, kort samengevat.</h2>
          </div>
          <Faq items={vragen} />
        </div>
      </section>
    </main>
  );
}
