"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Zet `.in` op elk `.reveal`-element zodra het in beeld komt — hetzelfde gedrag
 * als de mockup, maar opnieuw uitgevoerd na elke routewissel. Eén observer voor
 * de hele pagina in plaats van per component, want de klasse `.reveal` zit
 * verspreid door alle secties.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }

    // Vangnet: in een achtergrondtab vuurt de observer niet, waardoor alles op
    // opacity 0 zou blijven staan. Wat al in beeld staat tonen we daarom
    // meteen, en we herhalen dat zodra het tabblad zichtbaar wordt.
    const toonWatInBeeldStaat = () => {
      // Zonder meetbare viewport valt niet te bepalen wat in beeld staat. Dan
      // is alles tonen de veilige keuze: liever geen animatie dan geen tekst.
      if (!window.innerHeight) {
        els.forEach((el) => el.classList.add("in"));
        return;
      }
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add("in");
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );

    els.forEach((el, i) => {
      // Trapsgewijze vertraging, maar afgetopt zodat lange lijsten niet
      // seconden lang blijven inschuiven.
      el.style.transitionDelay = `${Math.min(i, 6) * 55}ms`;
      observer.observe(el);
    });

    toonWatInBeeldStaat();
    document.addEventListener("visibilitychange", toonWatInBeeldStaat);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", toonWatInBeeldStaat);
    };
  }, [pathname]);

  return null;
}
