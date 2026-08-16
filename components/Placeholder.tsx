/**
 * Beeld-plaatshouder uit de mockup. Zolang er geen echte foto's zijn, houdt dit
 * de verhoudingen van de layout vast. Vervangen door next/image zodra de
 * fotografie er is.
 */
export function Placeholder({
  label,
  variant,
  labelTop,
  className,
}: {
  label?: string;
  variant?: "sage" | "green" | "warm";
  labelTop?: boolean;
  className?: string;
}) {
  const classes = ["ph", variant ? `ph-${variant}` : "", className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      {label ? <span className={labelTop ? "ph-label top" : "ph-label"}>{label}</span> : null}
    </div>
  );
}
