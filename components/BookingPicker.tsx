"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";

const opties = [
  {
    naam: "Hoofdhuidanalyse",
    eyebrow: "Eigen atelier & diagnostiek",
    body: "Meet de conditie van uw hoofdhuid en ontvang een concreet, persoonlijk advies. Duurt ongeveer twintig minuten.",
    prijs: "€ 50",
  },
  {
    naam: "Adviesgesprek",
    eyebrow: "Vrijblijvend kennismaken",
    body: "Praat rustig door over haarverlies, haarwerken of verzorging. Zonder verplichting, met ruim de tijd.",
    prijs: "Gratis",
  },
];

/**
 * Keuzehulp voor een afspraak. Houdt voorlopig alleen de selectie bij en toont
 * die in de samenvatting; er wordt nog niets verstuurd of geboekt.
 */
export function BookingPicker() {
  const [keuze, setKeuze] = useState<string>(opties[0].naam);
  const [vestiging, setVestiging] = useState<string>(site.locations[0].city);

  return (
    <>
      <div className="book-options">
        {opties.map((optie) => (
          <div
            key={optie.naam}
            className={`book-card${keuze === optie.naam ? " selected" : ""}`}
            onClick={() => setKeuze(optie.naam)}
            role="radio"
            aria-checked={keuze === optie.naam}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setKeuze(optie.naam);
              }
            }}
          >
            <p className="eyebrow">{optie.eyebrow}</p>
            <h4>{optie.naam}</h4>
            <p>{optie.body}</p>
            <div className="price">{optie.prijs}</div>
          </div>
        ))}
      </div>

      <p className="pick-label">Kies uw vestiging</p>
      <div className="loc-tabs">
        {site.locations.map((loc) => (
          <button
            key={loc.city}
            className={`loc-tab${vestiging === loc.city ? " active" : ""}`}
            onClick={() => setVestiging(loc.city)}
          >
            {loc.city}
          </button>
        ))}
      </div>

      <div className="book-summary">
        <p className="txt">
          Uw keuze: <strong>{keuze}</strong> in <strong>{vestiging}</strong>
        </p>
        <a href="#contactform" className="btn btn-primary btn-sm">
          Doorgaan <ArrowRight />
        </a>
      </div>
    </>
  );
}
