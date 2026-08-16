import Link from "next/link";
import { routes } from "@/lib/site";

/** Kruimelpad bovenaan elke onderpagina. */
export function Crumb({ label }: { label: string }) {
  return (
    <div className="crumb">
      <Link href={routes.home}>Home</Link>
      <span>/</span>
      {label}
    </div>
  );
}
