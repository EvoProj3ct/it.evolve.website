import type { PersonalizationSummary } from "@/lib/ecommerce/contracts";
import { linkerBundleSize } from "@evolve/ecommerce-server/keyring-offers";
import { keyringColorName, keyringDesignLabels } from "@evolve/ecommerce-server/keyring-design";
import type { PublicBundleComponent } from "@evolve/ecommerce-server/catalog";
import styles from "./Storefront.module.css";

export function BundleContents({ components, quantity = 1 }: { components?: PublicBundleComponent[]; quantity?: number }) {
  if (!components?.length) return null;
  return <small className={styles.bundleContents}>{components.map(component =>
    `${(component.quantity * quantity).toLocaleString("it-IT")} × ${component.name}`).join(" · ")}</small>;
}

export function PersonalizationText({ value, quantity = 1, showColors = true, showBundle = true }: {
  value: PersonalizationSummary; quantity?: number; showColors?: boolean; showBundle?: boolean;
}) {
  const details = value.details;
  const bundleSize = showBundle ? linkerBundleSize(details?.kind) : undefined;
  const secondary = details && "secondaryColor" in details ? details.secondaryColor : undefined;
  const label = details?.kind === "e-disk-disc" ? "Titolo" : "Scritta";
  const design = details && "shape" in details ? keyringDesignLabels(details.shape, value.inscription, details) : undefined;
  const colorLabel = (color: string) => design ? keyringColorName(color) ?? "Colore personalizzato" : color;
  return <small>{[
    showColors && value.color && `Colore ${colorLabel(value.color)}`,
    showColors && secondary && `Secondario ${colorLabel(secondary)}`,
    !design && value.inscription && `${label} «${value.inscription}»`,
    bundleSize && `${bundleSize} portachiavi per confezione`,
    bundleSize && quantity > 1 && `${(bundleSize * quantity).toLocaleString("it-IT")} portachiavi in tutto`,
    ...(design ?? []),
    details?.kind === "e-disk-disc" && details.dedication && `Dedica «${details.dedication}»`,
    details?.kind === "e-disk-disc" && details.trackUrl && `Brano ${details.trackUrl.includes("spotify.com") ? "Spotify" : "YouTube"}`,
    details?.kind === "e-disk-bundle" && details.discs.map(disc => `«${disc.title}» · ${disc.color}${disc.dedication ? ` · ${disc.dedication}` : ""}`).join(" / "),
    details?.kind === "e-led" && `${({ flow: "Color flow", steady: "Fissa", breathe: "Respiro", pulse: "Pulse" })[details.effect]} · ${details.width} cm indicativi · ${details.brightness}%`,
    details?.kind === "e-led" && details.speedTenths && `Velocità ×${(details.speedTenths / 10).toLocaleString("it-IT")}`,
    value.hasLogo && "Logo allegato",
  ].filter(Boolean).join(" · ")}</small>;
}
