"use client";

import { useState } from "react";
import { site } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";

/**
 * Contactformulier zonder verzendkant: toont voorlopig enkel de bevestiging,
 * net als de mockup. De koppeling met e-mail volgt later.
 */
export function ContactForm() {
  const [verzonden, setVerzonden] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setVerzonden(true);
      }}
    >
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-naam">Naam</label>
          <input id="c-naam" type="text" placeholder="Uw naam" autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="c-tel">Telefoon</label>
          <input id="c-tel" type="tel" placeholder="Uw telefoonnummer" autoComplete="tel" />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="c-email">E-mail</label>
          <input id="c-email" type="email" placeholder="uw@email.be" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="c-loc">Vestiging</label>
          <select id="c-loc" defaultValue={site.locations[0].city}>
            {site.locations.map((loc) => (
              <option key={loc.city}>{loc.city}</option>
            ))}
            <option>Maakt niet uit</option>
          </select>
        </div>
      </div>
      <div className="field full">
        <label htmlFor="c-vraag">Uw vraag</label>
        <textarea
          id="c-vraag"
          placeholder="Beschrijf kort waarmee we u kunnen helpen. Hoe meer context, hoe gerichter we kunnen antwoorden."
        />
      </div>
      <label className="form-consent">
        <input type="checkbox" />{" "}
        <span>
          Ik ga ermee akkoord dat Madena mijn gegevens gebruikt om contact met mij op te nemen over deze
          vraag.
        </span>
      </label>
      <button type="submit" className="btn btn-primary">
        Bericht verzenden <ArrowRight />
      </button>
      {verzonden ? (
        <p
          className="form-done"
          style={{ marginTop: "18px", fontSize: "14px", color: "var(--green-800)", fontWeight: 600 }}
        >
          Bedankt. Wij nemen binnen één werkdag contact met u op.
        </p>
      ) : null}
    </form>
  );
}
