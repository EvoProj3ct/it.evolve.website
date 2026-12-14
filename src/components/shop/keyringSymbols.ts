import {
  keyringAllowsLettering, keyringLogotypeWidthLimits, keyringReliefForFace, keyringSymbolFitsSurface, keyringSymbolRadius, keyringSymbolStrokeWidth, keyringSymbolsOverlap, keyringSymbolWidth,
  type KeyringFace, type KeyringPosition, type KeyringSymbol, type KeyringSymbolChoice,
} from "@evolve/ecommerce-server/keyring-design";
import { keyringFaceLettering, keyringLetteringLayout, keyringLogoLayout } from "./keyringGeometry";
import type { KeyringSymbolDraft, ProductConfiguration } from "./products";

export { keyringSymbolArtwork } from "@evolve/ecommerce-server/keyring-design";

const candidatePositions = Array.from({ length: 35 }, (_, index) => (index - 17) * 10)
  .flatMap(x => Array.from({ length: 33 }, (_, index) => ({ x, y: (index - 16) * 10 })))
  .sort((a, b) => Math.hypot(a.x - 110, a.y + 65) - Math.hypot(b.x - 110, b.y + 65));
const surfaceCandidates = new Map<string, readonly KeyringPosition[]>();

function candidates(configuration: ProductConfiguration, symbol: KeyringSymbolChoice) {
  const key = [configuration.shape, configuration.keyring.hole, symbol.size, symbol.mode === "cut", symbol.face].join(":");
  const cached = surfaceCandidates.get(key);
  if (cached) return cached;
  const points = candidatePositions
    .map(point => symbol.face === "back" ? { x: -point.x, y: point.y } : point)
    .filter(point => keyringSymbolFitsSurface(configuration.shape, configuration.keyring.hole, { ...symbol, ...point }));
  surfaceCandidates.set(key, points);
  return points;
}

function inscriptionOn(configuration: ProductConfiguration, face: KeyringFace) {
  if (!keyringAllowsLettering(configuration.shape, face)) return "";
  return (face === "back" ? configuration.keyring.back.text : configuration.text).trim();
}

function letteringMark(configuration: ProductConfiguration, face: KeyringFace, inscription: string, position?: KeyringPosition) {
  const back = face === "back";
  const lettering = { ...keyringFaceLettering(configuration, face), ...position };
  const { x, y, width, height, rotation } = keyringLetteringLayout(configuration.shape, lettering, inscription, !back && !!configuration.logo);
  return { x: back ? -x : x, y, width: rotation ? height : width, height: rotation ? width : height };
}

export function keyringLetteringContains(configuration: ProductConfiguration, face: KeyringFace, point: KeyringPosition) {
  const inscription = inscriptionOn(configuration, face);
  if (!inscription) return false;
  const mark = letteringMark(configuration, face, inscription);
  return Math.abs(point.x - mark.x) <= mark.width / 2 && Math.abs(point.y - mark.y) <= mark.height / 2;
}

export function keyringSymbolVisibleOn(symbol: KeyringSymbolChoice, face: KeyringFace) {
  return symbol.face === face || symbol.mode === "cut";
}

function surfaceMarks(configuration: ProductConfiguration, face: KeyringFace) {
  const back = face === "back";
  const logo = !back && keyringAllowsLettering(configuration.shape, face) && !!configuration.logo;
  const inscription = inscriptionOn(configuration, face);
  const marks = [];
  if (inscription) marks.push(letteringMark(configuration, face, inscription));
  if (logo) marks.push({ x: 0, ...keyringLogoLayout(configuration.shape, !!inscription) });
  return marks;
}

function clearsMark(symbol: KeyringSymbol, mark: ReturnType<typeof letteringMark>) {
  const dx = Math.max(0, Math.abs(symbol.x / 100 - mark.x) - mark.width / 2);
  const dy = Math.max(0, Math.abs(symbol.y / 100 - mark.y) - mark.height / 2);
  return Math.hypot(dx, dy) >= keyringSymbolRadius(symbol) + .07;
}

function fitsAmongMarks(symbol: KeyringSymbol, marks: ReturnType<typeof surfaceMarks>, others: readonly (KeyringSymbol | null)[]) {
  return marks.every(mark => clearsMark(symbol, mark)) && others.every(other => !other || !keyringSymbolsOverlap(symbol, other));
}

function placeSymbol(choice: KeyringSymbolDraft, { x, y }: KeyringPosition): KeyringSymbol {
  const { kind, mode, face, size, relief } = choice;
  return { kind, mode, face, size, relief: keyringReliefForFace(face, relief), x, y };
}

function fitLogotype(configuration: ProductConfiguration, choice: KeyringSymbolDraft, marks: ReturnType<typeof surfaceMarks>,
  placed: readonly KeyringSymbol[]) {
  if (choice.mode === "cut" || marks.length) return null;
  const center = placeSymbol(choice, { x: 0, y: 0 });
  let { min, max } = keyringLogotypeWidthLimits;
  let largest: KeyringSymbol | null = null;
  // At a fixed center, increasing the width cannot restore lost clearance.
  while (min <= max) {
    const widthHundredths = Math.floor((min + max) / 2);
    const symbol = { ...center, widthHundredths };
    if (keyringSymbolFitsSurface(configuration.shape, configuration.keyring.hole, symbol)
        && fitsAmongMarks(symbol, marks, placed)) {
      largest = symbol;
      min = widthHundredths + 1;
    } else max = widthHundredths - 1;
  }
  return largest;
}

export function layoutKeyringSymbols(configuration: ProductConfiguration, choices = configuration.keyring.symbols ?? []) {
  if (!choices.length) return [];
  const marks = { front: surfaceMarks(configuration, "front"), back: surfaceMarks(configuration, "back") };
  const placed: KeyringSymbol[] = [];
  const results: (KeyringSymbol | null)[] = choices.map(() => null);
  const priority = (choice: KeyringSymbolChoice) => choice.mode === "cut" ? 0 : choice.size === "logotype" ? 1 : 2;
  const indices = choices.map((_, index) => index).sort((a, b) => priority(choices[a]) - priority(choices[b]));
  const markList = (choice: KeyringSymbolChoice) => choice.mode === "cut" ? [...marks.front, ...marks.back] : marks[choice.face];
  // Keep the positions chosen by the user before assigning room to new or displaced symbols.
  for (const index of indices) {
    const choice = choices[index];
    if (!choice.position || choice.size === "logotype") continue;
    const symbol = placeSymbol(choice, choice.position);
    if (!keyringSymbolFitsSurface(configuration.shape, configuration.keyring.hole, symbol)
      || !fitsAmongMarks(symbol, markList(choice), placed)) continue;
    results[index] = symbol;
    placed.push(symbol);
  }
  for (const index of indices) {
    if (results[index]) continue;
    const choice = choices[index];
    const occupied = markList(choice);
    const point = choice.size === "logotype" ? undefined : candidates(configuration, choice)
      .find(point => fitsAmongMarks(placeSymbol(choice, point), occupied, placed));
    const symbol = choice.size === "logotype" ? fitLogotype(configuration, choice, occupied, placed)
      : point && placeSymbol(choice, point);
    if (!symbol) continue;
    results[index] = symbol;
    placed.push(symbol);
  }
  return results;
}

function symbolPositionConstraint(configuration: ProductConfiguration, layout: readonly (KeyringSymbol | null)[], index: number) {
  const choice = layout[index];
  if (!choice || choice.size === "logotype") return () => false;
  const marks = choice.mode === "cut"
    ? [...surfaceMarks(configuration, "front"), ...surfaceMarks(configuration, "back")]
    : surfaceMarks(configuration, choice.face);
  const others = layout.filter((_, otherIndex) => otherIndex !== index);
  return (position: KeyringPosition) => {
    const symbol = { ...choice, ...position };
    return keyringSymbolFitsSurface(configuration.shape, configuration.keyring.hole, symbol) && fitsAmongMarks(symbol, marks, others);
  };
}

// Step along the drag so even a fast pointer move cannot jump over an obstacle.
function constrainMovement(from: KeyringPosition, target: KeyringPosition, fits: (position: KeyringPosition) => boolean) {
  const dx = target.x - from.x, dy = target.y - from.y;
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3);
  let result = from;
  for (let step = 1; step <= steps; step++) {
    const position = { x: Math.round(from.x + dx * step / steps), y: Math.round(from.y + dy * step / steps) };
    if (!fits(position)) break;
    result = position;
  }
  return result;
}

export function moveKeyringSymbol(configuration: ProductConfiguration, layout: readonly (KeyringSymbol | null)[],
  index: number, from: KeyringPosition, target: KeyringPosition) {
  if (layout[index]?.size === "logotype") return from;
  const bound = (coordinate: number) => Math.max(-200, Math.min(200, Math.round(coordinate)));
  return constrainMovement(from, { x: bound(target.x), y: bound(target.y) }, symbolPositionConstraint(configuration, layout, index));
}

export function pinKeyringSymbols(configuration: ProductConfiguration, layout = layoutKeyringSymbols(configuration)) {
  return (configuration.keyring.symbols ?? []).map((choice, index) => {
    const placed = layout[index];
    return placed ? { ...choice, position: { x: placed.x, y: placed.y } } : choice;
  });
}

export function saveKeyringSymbolPosition(configuration: ProductConfiguration, index: number, position: KeyringPosition): ProductConfiguration {
  if (!configuration.keyring.symbols?.[index]) return configuration;
  const layout = layoutKeyringSymbols(configuration);
  if (!symbolPositionConstraint(configuration, layout, index)(position)) return configuration;
  const symbols = pinKeyringSymbols(configuration, layout);
  symbols[index] = { ...symbols[index], position };
  return { ...configuration, keyring: { ...configuration.keyring, symbols } };
}

export function removeKeyringSymbol(configuration: ProductConfiguration, index: number): ProductConfiguration {
  if (!configuration.keyring.symbols?.[index]) return configuration;
  const symbols = pinKeyringSymbols(configuration).filter((_, choiceIndex) => choiceIndex !== index);
  return { ...configuration, keyring: { ...configuration.keyring, symbols } };
}

export function moveKeyringLettering(configuration: ProductConfiguration, face: KeyringFace, layout: readonly (KeyringSymbol | null)[],
  from: KeyringPosition, target: KeyringPosition) {
  const obstacles = layout.filter(symbol => symbol && (symbol.face === face || symbol.mode === "cut"));
  if (!obstacles.length) return target;
  const inscription = inscriptionOn(configuration, face);
  return constrainMovement(from, target, position => {
    const mark = letteringMark(configuration, face, inscription, position);
    return obstacles.every(symbol => !symbol || clearsMark(symbol, mark));
  });
}

export function symbolView(symbol: KeyringSymbol, face: KeyringFace, originX: number, originY: number, factor: number) {
  const scale = keyringSymbolWidth(symbol) * factor / 100;
  const x = originX + (face === "back" ? -symbol.x : symbol.x) * factor / 100;
  const y = originY - symbol.y * factor / 100;
  const mirror = symbol.face === face ? 1 : -1;
  return { transform: `translate(${x} ${y}) scale(${scale * mirror} ${scale}) translate(-50 -50)`,
    strokeWidth: keyringSymbolStrokeWidth(symbol) * factor / scale };
}

