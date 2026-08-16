"use client";

import { useState } from "react";

/**
 * Voorlopig zonder verzendkant: de mockup toonde enkel de bevestiging. Koppelen
 * aan een echte lijst (Mailchimp/Resend/…) gebeurt later.
 */
export function NewsletterForm() {
  const [done, setDone] = useState(false);

  return (
    <>
      <form
        className="newsletter-form"
        onSubmit={(e) => {
          e.preventDefault();
          e.currentTarget.reset();
          setDone(true);
        }}
      >
        <input type="email" placeholder="Uw e-mailadres" aria-label="E-mailadres" required />
        <button type="submit">Aanmelden</button>
      </form>
      <p className="footer-note">
        {done ? "Bedankt voor uw aanmelding." : "U kan zich op elk moment weer uitschrijven."}
      </p>
    </>
  );
}
