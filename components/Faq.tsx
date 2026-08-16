"use client";

import { useRef } from "react";

/**
 * Vraag-en-antwoordblok waarin telkens één item open staat. Blijft op
 * `<details>` gebouwd, zodat het ook zonder JS uitklapbaar is en de inhoud
 * vindbaar blijft voor zoekmachines.
 */
export function Faq({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  const groupRef = useRef<HTMLDivElement>(null);

  const closeOthers = (current: HTMLDetailsElement) => {
    if (!current.open) return;
    groupRef.current?.querySelectorAll("details").forEach((d) => {
      if (d !== current) d.open = false;
    });
  };

  return (
    <div className="faq" ref={groupRef}>
      {items.map((item) => (
        <details key={item.q} onToggle={(e) => closeOthers(e.currentTarget)}>
          <summary>{item.q}</summary>
          <div className="answer">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
