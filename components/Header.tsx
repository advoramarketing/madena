"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { routes, servicePaths, site } from "@/lib/site";
import { ArrowRight, ChevronDown, Phone } from "@/components/Icons";

// Elke link komt uit op de sectie die hij belooft. "Onderhoud" en "Toupet"
// landden eerder allebei bovenaan de haarwerkenpagina, wat aanvoelde als een
// verkeerde link.
const megaItems = [
  { href: routes.haarverlies, title: "Haarverlies", sub: "Herken de oorzaak en ontdek wat er mogelijk is" },
  { href: routes.haarwerken, title: "Haarwerken & pruiken", sub: "Maatwerk en confectie, in eigen atelier afgewerkt" },
  { href: routes.hoofdhuid, title: "Hoofdhuidverzorging", sub: "Meetbare analyse en een traject op maat" },
  { href: routes.oncologie, title: "Bij chemo & oncologie", sub: "Rustige begeleiding, inclusief terugbetaling" },
  {
    href: `${routes.haarwerken}#toupet`,
    title: "Toupet voor mannen",
    sub: "Discrete haaraanvulling op uw eigen haarlijn",
  },
  {
    href: `${routes.haarwerken}#onderhoud`,
    title: "Onderhoud & herstel",
    sub: "Ook voor haarwerken die u elders kocht",
  },
];

const mobileLinks = [
  { href: routes.haarverlies, label: "Haarverlies" },
  { href: routes.haarwerken, label: "Haarwerken & pruiken" },
  { href: routes.hoofdhuid, label: "Hoofdhuidverzorging" },
  { href: routes.oncologie, label: "Bij chemo & oncologie" },
  { href: routes.over, label: "Over Madena" },
  { href: routes.contact, label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // De mockup stuurt de menu-animaties aan via klassen op <body>; dat gedrag
  // houden we aan zodat de CSS ongewijzigd kan blijven.
  useEffect(() => {
    document.body.classList.toggle("mega-open", megaOpen);
    document.body.classList.toggle("menu-open", menuOpen);
    document.body.classList.toggle("no-scroll", menuOpen);
  }, [megaOpen, menuOpen]);

  // Bij een routewissel moet alles dicht, anders blijft het menu over de
  // nieuwe pagina hangen.
  useEffect(() => {
    setMegaOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMegaOpen(false);
      setMenuOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!megaRef.current?.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const isService = servicePaths.includes(pathname);

  return (
    <>
      <header className={`site-nav${scrolled ? " scrolled" : ""}`} id="siteNav">
        <div className="nav-top">
          <div className="nav-top-inner">
            <span className="places">
              <i />
              {site.locations.map((l) => l.city).join(" · ")}
            </span>
            <span className="util">
              <span>{site.hours.short}</span>
              <span className="sep" />
              <a href={site.phoneHref}>{site.phone}</a>
              <span className="sep" />
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </span>
          </div>
        </div>

        <div className="nav-inner">
          <Link href={routes.home} className="logo">
            <span className="mark" />
            MADENA
          </Link>

          <nav className="nav-links" aria-label="Hoofdnavigatie">
            <div className="has-mega" ref={megaRef}>
              <button
                className={`nav-trigger${isService ? " active" : ""}`}
                id="megaTrigger"
                aria-expanded={megaOpen}
                aria-controls="megaPanel"
                onClick={(e) => {
                  e.stopPropagation();
                  setMegaOpen((v) => !v);
                }}
              >
                Oplossingen
                <ChevronDown className="chev" />
              </button>

              <div className="mega" id="megaPanel">
                <div className="mega-inner">
                  <div>
                    <p className="mega-col-label">Waarvoor u bij ons terechtkunt</p>
                    <div className="mega-list">
                      {megaItems.map((item) => (
                        <Link key={item.title} href={item.href} className="mega-item">
                          <strong>{item.title}</strong>
                          <span>{item.sub}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="mega-aside">
                    <p className="mega-col-label">Weet u het nog niet?</p>
                    <h4>Begin gewoon met een gesprek.</h4>
                    <p>
                      Vertel wat u opmerkt; wij bekijken samen wat zinvol is. U beslist daarna pas, en het
                      kost u niets.
                    </p>
                    <Link href={routes.contact} className="btn btn-light btn-sm">
                      Gesprek plannen <ArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <Link href={routes.over} className={pathname === routes.over ? "active" : undefined}>
              Over Madena
            </Link>
            <Link href={routes.contact} className={pathname === routes.contact ? "active" : undefined}>
              Contact
            </Link>
          </nav>

          <div className="nav-right">
            <a href={site.phoneHref} className="nav-call">
              <Phone />
              {site.phone}
            </a>
            <Link href={routes.contact} className="btn btn-primary btn-sm">
              Afspraak maken
            </Link>
            <button
              className="hamburger"
              id="hamburger"
              aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className="mobile-menu" id="mobileMenu">
        {mobileLinks.map((link) => (
          <Link key={link.href + link.label} href={link.href} className="m-link">
            {link.label} <ArrowRight />
          </Link>
        ))}
        <div className="m-foot">
          <Link href={routes.contact} className="btn btn-primary">
            Afspraak maken
          </Link>
          <a href={site.phoneHref} className="btn btn-outline">
            {site.phone} bellen
          </a>
          <p className="m-meta">
            {site.locations.map((l) => l.city).join(" · ")}
            <br />
            {site.hours.short}
          </p>
        </div>
      </div>
    </>
  );
}
