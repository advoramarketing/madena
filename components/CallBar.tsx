import Link from "next/link";
import { routes, site } from "@/lib/site";
import { Phone } from "@/components/Icons";

/** Vaste balk onderaan het scherm op mobiel. Verborgen op desktop via CSS. */
export function CallBar() {
  return (
    <div className="call-bar">
      <a href={site.phoneHref} className="btn btn-outline">
        <Phone />
        Bellen
      </a>
      <Link href={routes.contact} className="btn btn-primary">
        Afspraak maken
      </Link>
    </div>
  );
}
