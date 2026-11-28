import {
  keyringLogotypeWidthLimits, keyringSymbolFitsSurface, keyringSymbolRadius, keyringSymbolsOverlap, keyringSymbolWidth,
  type KeyringFace, type KeyringPosition, type KeyringSymbol, type KeyringSymbolChoice, type KeyringSymbolKind,
} from "@evolve/ecommerce-server/keyring-design";
import { keyringLetteringLayout, keyringLogoLayout } from "./keyringGeometry";
import type { KeyringSymbolDraft, ProductConfiguration } from "./products";

export const keyringSymbolStroke = .036;

// The outer contour is also the stencil. Inner details use closed paths so they can be engraved.
export const keyringSymbolArtwork: Record<KeyringSymbolKind, { outline: string; details?: string }> = {
  star: { outline: "M44 17 Q50 6 56 17 L64 34 Q66 38 71 39 L86 41 Q94 42 88 49 L75 60 Q72 63 73 68 L77 84 Q79 92 71 88 L55 79 Q50 76 45 79 L29 88 Q21 92 23 84 L27 68 Q28 63 25 60 L12 49 Q6 42 14 41 L29 39 Q34 38 36 34Z" },
  smile: {
    outline: "M90 50 A40 40 0 1 1 10 50 A40 40 0 1 1 90 50Z",
    details: "M43 39 A6 6 0 1 1 31 39 A6 6 0 1 1 43 39Z M69 39 A6 6 0 1 1 57 39 A6 6 0 1 1 69 39Z M30 56 Q50 68 70 56 Q75 57 72 62 Q64 75 50 75 Q36 75 28 62 Q25 57 30 56Z",
  },
  thumb: {
    outline: "M13 53 Q13 46 20 46 H29 Q35 46 40 39 L49 26 Q51 22 51 16 Q54 11 60 13 Q69 15 67 25 L62 42 H76 Q89 42 88 55 L84 72 Q81 85 68 85 H20 Q13 85 13 78Z",
    details: "M24 56 Q24 51 29 51 Q34 51 34 56 V75 Q34 80 29 80 Q24 80 24 75Z",
  },
  arcade: {
    outline: "M13 49 Q13 18 42 13 L59 12 Q74 12 83 25 Q90 33 80 39 L62 48 Q57 51 63 54 L82 63 Q89 67 82 77 Q73 88 57 89 H42 Q13 88 13 49Z",
    details: "M50 25 Q53 23 56 26 L60 30 Q63 33 60 36 L55 41 Q52 44 49 41 L44 36 Q41 33 44 30Z",
  },
  ghost: {
    outline: "M12 75 V54 Q12 16 50 16 Q88 16 88 54 V76 Q88 88 78 86 Q73 85 68 80 Q63 75 58 81 Q50 90 42 81 Q37 75 32 80 Q27 87 21 86 Q12 86 12 75Z",
    details: "M43 46 V53 Q43 59 37 59 Q31 59 31 53 V46 Q31 40 37 40 Q43 40 43 46Z M69 46 V53 Q69 59 63 59 Q57 59 57 53 V46 Q57 40 63 40 Q69 40 69 46Z",
  },
  heart: { outline: "M50 25 C36 4 11 14 11 37 C11 58 34 71 50 85 C66 71 89 58 89 37 C89 14 64 4 50 25Z" },
  instagram: {
    outline: "M30 14 H70 Q86 14 86 30 V70 Q86 86 70 86 H30 Q14 86 14 70 V30 Q14 14 30 14Z",
    details: "M69 51 A19 19 0 1 1 31 51 A19 19 0 1 1 69 51Z M59 51 A9 9 0 1 0 41 51 A9 9 0 1 0 59 51Z M78 30 A5.5 5.5 0 1 1 67 30 A5.5 5.5 0 1 1 78 30Z",
  },
  nfc: {
    outline: "M31 14 H69 Q86 14 86 31 V69 Q86 86 69 86 H31 Q14 86 14 69 V31 Q14 14 31 14Z",
    details: "M29 44 A6 6 0 1 0 29 56 A6 6 0 1 0 29 44Z M48 36 Q62 50 48 64 Q43 68 40 63 Q38 60 42 57 Q48 50 42 43 Q38 40 40 37 Q43 32 48 36Z M63 27 Q86 50 63 73 Q58 78 54 73 Q51 70 55 66 Q72 50 55 34 Q51 30 54 27 Q58 22 63 27Z",
  },
  linkedin: {
    outline: "M22 13 H78 Q87 13 87 22 V78 Q87 87 78 87 H22 Q13 87 13 78 V22 Q13 13 22 13Z",
    details: "M40 32 A6 6 0 1 1 28 32 A6 6 0 1 1 40 32Z M29 44 H39 V73 H29Z M47 44 H57 V48 Q60 43 66 43 Q76 43 76 55 V73 H66 V57 Q66 52 62 52 Q57 52 57 57 V73 H47Z",
  },
  user: {
    outline: "M69 32 Q69 45 61 52 Q84 58 87 79 Q87 87 79 87 H21 Q13 87 13 79 Q16 58 39 52 Q31 45 31 32 A19 19 0 1 1 69 32Z",
    details: "M29 75 Q35 63 50 63 Q65 63 71 75 Q63 70 50 70 Q37 70 29 75Z",
  },
  link: {
    outline: "M18 54 L36 36 Q44 28 54 30 L65 19 Q76 8 86 19 Q96 29 85 42 L65 62 Q57 70 46 68 L34 80 Q24 91 14 81 Q4 70 18 54Z",
    details: "M20 66 L33 53 Q37 49 41 53 Q45 57 41 61 L28 74 Q24 78 20 74 Q16 70 20 66Z M59 39 L72 26 Q76 22 80 26 Q84 30 80 34 L67 47 Q63 51 59 47 Q55 43 59 39Z",
  },
  car: {
    outline: "M11 54 Q11 41 24 37 L34 25 Q40 18 49 18 H61 Q71 18 77 28 L83 37 Q90 41 90 53 V66 Q90 73 82 73 H79 Q76 84 67 84 Q58 84 55 73 H44 Q41 84 32 84 Q22 84 19 73 Q11 72 11 65Z",
    details: "M33 40 L41 29 Q44 26 50 26 H60 Q65 26 68 31 L73 40Z",
  },
  euro: {
    outline: "M81 16 Q88 20 83 28 Q80 33 75 30 Q66 24 57 25 Q44 25 38 37 H68 Q74 37 72 43 Q71 47 66 47 H34 L33 54 H64 Q70 54 68 60 Q67 64 62 64 H37 Q44 76 57 77 Q69 77 77 70 Q83 66 86 73 Q88 78 83 82 Q72 90 56 90 Q33 88 22 64 H14 Q8 64 8 59 Q8 54 14 54 H20 V47 H14 Q8 47 8 42 Q8 37 14 37 H23 Q32 13 55 11 Q70 9 81 16Z",
  },
  plane: {
    outline: "M50 10 Q58 10 60 22 L61 39 L84 52 Q92 57 89 64 Q86 71 78 68 L61 59 L60 72 L69 79 Q74 84 70 89 Q67 93 61 89 L50 82 L39 89 Q33 93 30 89 Q26 84 31 79 L40 72 L39 59 L22 68 Q14 71 11 64 Q8 57 16 52 L39 39 L40 22 Q42 10 50 10Z",
  },
  ticket: {
    outline: "M21 22 H79 Q90 22 90 33 V38 Q90 42 85 43 Q77 44 77 50 Q77 56 85 57 Q90 58 90 62 V67 Q90 78 79 78 H21 Q10 78 10 67 V62 Q10 58 15 57 Q23 56 23 50 Q23 44 15 43 Q10 42 10 38 V33 Q10 22 21 22Z",
    details: "M38 43 H62 Q69 43 69 50 Q69 57 62 57 H38 Q31 57 31 50 Q31 43 38 43Z",
  },
  suitcase: {
    outline: "M27 31 H32 Q35 31 35 27 V24 Q35 13 46 13 H54 Q65 13 65 24 V27 Q65 31 68 31 H73 Q89 31 89 47 V70 Q89 86 73 86 H27 Q11 86 11 70 V47 Q11 31 27 31Z",
    details: "M34 47 Q40 47 40 53 V67 Q40 73 34 73 Q28 73 28 67 V53 Q28 47 34 47Z M66 47 Q72 47 72 53 V67 Q72 73 66 73 Q60 73 60 67 V53 Q60 47 66 47Z",
  },
  tire: {
    outline: "M90 50 A40 40 0 1 1 10 50 A40 40 0 1 1 90 50Z",
    details: "M25 37 Q29 28 38 25 Q44 23 44 29 V37 Q44 44 37 44 H29 Q23 44 25 37Z M75 37 Q71 28 62 25 Q56 23 56 29 V37 Q56 44 63 44 H71 Q77 44 75 37Z M25 63 Q29 72 38 75 Q44 77 44 71 V63 Q44 56 37 56 H29 Q23 56 25 63Z M75 63 Q71 72 62 75 Q56 77 56 71 V63 Q56 56 63 56 H71 Q77 56 75 63Z",
  },
  medicalBag: {
    outline: "M22 34 H32 Q36 34 36 29 V25 Q36 14 47 14 H53 Q64 14 64 25 V29 Q64 34 68 34 H78 Q89 34 89 45 V75 Q89 86 78 86 H22 Q11 86 11 75 V45 Q11 34 22 34Z",
    details: "M47 43 H53 Q57 43 57 47 V53 H63 Q67 53 67 57 V63 Q67 67 63 67 H57 V73 Q57 77 53 77 H47 Q43 77 43 73 V67 H37 Q33 67 33 63 V57 Q33 53 37 53 H43 V47 Q43 43 47 43Z",
  },
  wrench: {
    outline: "M18 66 L45 41 C38 22 54 9 71 13 Q76 14 73 19 L65 27 Q61 31 66 36 Q71 41 75 37 L83 29 Q87 25 88 31 C91 49 77 62 61 57 L36 84 Q27 94 17 84 Q8 75 18 66Z",
  },
  door: {
    outline: "M31 14 H67 Q80 14 80 27 V78 Q80 88 70 88 H28 Q20 88 20 80 V25 Q20 14 31 14Z",
    details: "M57 47 H65 Q71 47 71 54 Q71 61 65 61 H57 Q51 61 51 54 Q51 47 57 47Z",
  },
  coffee: {
    outline: "M22 24 H63 Q70 24 71 31 C88 28 94 38 92 51 Q90 65 68 65 Q63 81 50 81 H35 Q18 81 14 65 L10 38 Q8 24 22 24Z",
    details: "M72 45 Q74 40 78 40 Q84 40 82 47 Q81 54 73 54 Q70 54 71 50Z",
  },
  storefront: {
    outline: "M30 20 H70 Q78 20 82 27 L90 42 Q94 53 83 59 V74 Q83 84 73 84 H27 Q17 84 17 74 V59 Q6 53 10 42 L18 27 Q22 20 30 20Z",
    details: "M29 40 Q29 35 35 35 H65 Q71 35 71 40 Q71 45 65 45 H35 Q29 45 29 40Z M31 62 Q31 56 37 56 H63 Q69 56 69 62 V68 Q69 74 63 74 H37 Q31 74 31 68Z",
  },
  house: {
    outline: "M15 42 L42 17 Q50 10 58 17 L85 42 Q94 50 86 57 Q83 59 78 58 V75 Q78 86 67 86 H33 Q22 86 22 75 V58 Q17 59 14 57 Q6 50 15 42Z",
    details: "M39 69 V56 Q39 50 45 50 H55 Q61 50 61 56 V69 Q61 75 55 75 H45 Q39 75 39 69Z",
  },
  leaf: {
    outline: "M16 74 Q11 32 40 19 Q59 10 82 17 Q89 20 90 28 Q92 62 69 76 Q51 87 32 77 L26 83 Q20 89 15 83 Q12 79 16 74Z",
    details: "M31 61 Q40 42 65 32 Q72 29 75 36 Q77 41 70 44 Q51 53 42 66 Q38 73 32 68 Q28 66 31 61Z",
  },
};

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
  return (face === "back" ? configuration.keyring.back.text : configuration.text).trim();
}

function letteringMark(configuration: ProductConfiguration, face: KeyringFace, inscription: string, position?: KeyringPosition) {
  const back = face === "back";
  const lettering = { ...configuration.keyring[face], ...position };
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
  const logo = !back && !!configuration.logo;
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
  return { kind, mode, face, size, relief, x, y };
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
    strokeWidth: keyringSymbolStroke * factor / scale };
}

