import Link from "next/link";
import { routes, site } from "@/lib/site";
import { ArrowRight } from "@/components/Icons";

/** Het donkere afsluitblok onderaan bijna elke pagina. */
export function CtaBand({
  title,
  children,
  cta = "Adviesgesprek plannen",
  href = routes.contact,
  secondary,
}: {
  title: string;
  children: React.ReactNode;
  cta?: string;
  href?: string;
  /** Tweede knop. Standaard het telefoonnummer; `null` laat hem weg. */
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section className="tight">
      <div className="container">
        <div className="cta-band reveal">
          <div>
            <h2>{title}</h2>
            <p>{children}</p>
          </div>
          <div className="actions">
            <Link href={href} className="btn btn-light">
              {cta} <ArrowRight />
            </Link>
            {secondary === null ? null : secondary ? (
              <Link href={secondary.href} className="btn btn-outline-light">
                {secondary.label}
              </Link>
            ) : (
              <a href={site.phoneHref} className="btn btn-outline-light">
                {site.phone}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
