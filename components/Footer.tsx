import Link from "next/link";
import { routes, site } from "@/lib/site";
import { Facebook, Instagram, Mail } from "@/components/Icons";
import { NewsletterForm } from "@/components/NewsletterForm";

const diensten = [
  { href: routes.haarwerken, label: "Haarwerken & pruiken" },
  { href: `${routes.haarwerken}#toupet`, label: "Toupet voor mannen" },
  { href: routes.hoofdhuid, label: "Hoofdhuidverzorging" },
  { href: routes.haarverlies, label: "Haarverlies" },
  { href: routes.oncologie, label: "Bij chemo & oncologie" },
  { href: `${routes.haarwerken}#onderhoud`, label: "Onderhoud & herstel" },
];

export function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href={routes.home} className="logo">
              <span className="mark" />
              MADENA
            </Link>
            <p>
              Haar en hoofdhuid, in vertrouwde handen. Drie vestigingen in Vlaanderen, één persoonlijke
              aanpak en een eigen atelier.
            </p>
            <div className="footer-socials">
              {/* TODO: echte sociale profielen invullen zodra die er zijn. */}
              <a href="#" aria-label="Instagram">
                <Instagram />
              </a>
              <a href="#" aria-label="Facebook">
                <Facebook />
              </a>
              <a href={`mailto:${site.email}`} aria-label="E-mail">
                <Mail />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h5>Diensten</h5>
            <ul>
              {diensten.map((d) => (
                <li key={d.label}>
                  <Link href={d.href}>{d.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h5>Madena</h5>
            <ul>
              <li>
                <Link href={routes.over}>Over Madena</Link>
              </li>
              {site.locations.map((l) => (
                <li key={l.name}>
                  <Link href={routes.contact}>{l.name}</Link>
                </li>
              ))}
              <li>
                <Link href={routes.contact}>Contact &amp; afspraak</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Blijf op de hoogte</h5>
            <p style={{ fontSize: "14px" }}>
              Af en toe een bericht over haar- en hoofdhuidverzorging. Geen wekelijkse mails, dat beloven
              we.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {site.legalName} · {site.vat}
          </p>
          <div className="footer-bottom-links">
            <Link href={`${routes.juridisch}#privacy`}>Privacybeleid</Link>
            <Link href={`${routes.juridisch}#cookies`}>Cookiebeleid</Link>
            <Link href={`${routes.juridisch}#voorwaarden`}>Algemene voorwaarden</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
