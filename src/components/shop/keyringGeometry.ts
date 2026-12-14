import { keyringReliefForFace, type KeyringFace } from "@evolve/ecommerce-server/keyring-design";
import type { ProductConfiguration } from "./products";

export {
  keyringDepth, keyringHoleRadius, keyringHoles, keyringLetterSpacing, keyringLetterStackStep, keyringLetteringLayout,
  keyringLogoLayout, keyringOutline, keyringTypeface, type KeyringTypeface,
} from "@evolve/ecommerce-server/keyring-design";

export function keyringFaceLettering(configuration: ProductConfiguration, face: KeyringFace) {
  const style = configuration.keyring[face];
  return { ...style, relief: keyringReliefForFace(face, style.relief) };
}
