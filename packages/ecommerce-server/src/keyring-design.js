// Anteprime sRGB campionate dalla palette digitale del PLA Matte Elegoo (gamma UE).
export const keyringMatteColors = Object.freeze({
  black: { name: "Nero carbone", hex: "#090909" },
  white: { name: "Bianco gesso", hex: "#F6F6F6" },
  grey: { name: "Grigio ardesia", hex: "#969799" },
  ruby: { name: "Rosso rubino", hex: "#BB2C2E" },
  navy: { name: "Blu inchiostro", hex: "#2D3F6F" },
  ice: { name: "Azzurro ghiaccio", hex: "#B3F3FD" },
  teal: { name: "Verde laguna", hex: "#74CDC7" },
  mint: { name: "Menta pastello", hex: "#DBEBBA" },
  yellow: { name: "Giallo mimosa", hex: "#F7D863" },
  lavender: { name: "Lavanda", hex: "#9D85D1" },
  pink: { name: "Rosa petalo", hex: "#F9C2D5" },
  beige: { name: "Sabbia chiara", hex: "#F4E0B8" },
  brown: { name: "Cacao", hex: "#805947" },
  orange: { name: "Mandarino", hex: "#F78D52" },
});

const legacyKeyringColorNames = new Map([
  ["#E9F0ED", "Ghiaccio"], ["#F5F1E8", "Bianco latte"], ["#BAC3BF", "Grigio perla"],
  ["#829BA3", "Titanio"], ["#49504E", "Grafite"], ["#263C42", "Ardesia"], ["#171B19", "Nero"],
  ["#202D5A", "Blu notte"], ["#2C7A62", "Petrolio"], ["#114928", "Foresta"], ["#578B60", "Salvia"],
  ["#72C94F", "Verde Evolve"], ["#D7C4A0", "Sabbia"], ["#795442", "Cacao"],
  ["#BC634A", "Terracotta"], ["#8567C1", "Viola Evolve"],
]);

export function keyringColorName(hex) {
  const code = hex.toUpperCase();
  return Object.values(keyringMatteColors).find(color => color.hex === code)?.name ?? legacyKeyringColorNames.get(code);
}

export const keyringShapeNames = Object.freeze({
  rectangle: "Rettangolo", square: "Quadrato", circle: "Cerchio", triangle: "Triangolo",
  ellipse: "Ellisse", heart: "Cuore", star: "Stella", hexagon: "Esagono", cube: "Cubetto",
  tree: "Albero di Natale", gift: "Pacchetto regalo",
});
export const keyringShapes = Object.freeze(Object.keys(keyringShapeNames));
export const keyringTextSizes = Object.freeze(["small", "medium", "large"]);
export const keyringTextOrientations = Object.freeze(["horizontal", "vertical"]);
export const keyringTextSizeNames = Object.freeze({ small: "Piccola", medium: "Media", large: "Grande" });
export const keyringTextOrientationNames = Object.freeze({ horizontal: "Orizzontale", vertical: "Verticale" });
export const keyringReliefNames = Object.freeze({ flat: "Al piano", raised: "Altorilievo", recessed: "Bassorilievo" });
export const keyringReliefs = Object.freeze(Object.keys(keyringReliefNames));
export function keyringReliefForFace(face, relief = "flat") {
  return face === "back" ? "flat" : relief;
}
export const keyringFontNames = Object.freeze({
  helvetica: "Helvetica", rounded: "Helvetica Rounded", condensed: "Helvetica Compressa", inter: "Inter", mono: "Geist Mono",
});
export const keyringFonts = Object.freeze(Object.keys(keyringFontNames));
export const keyringRaisedFontName = "Helvetica Bold";
export const keyringSymbolNames = Object.freeze({
  star: "Stella", smile: "Smile", thumb: "Pollice in su", arcade: "Mangiapunti arcade",
  ghost: "Fantasmino", heart: "Cuore · Mi piace", instagram: "Instagram", nfc: "NFC",
  linkedin: "LinkedIn", user: "Profilo", link: "Collegamento",
  car: "Auto", sportsCar: "Auto sportiva", euro: "Euro", plane: "Aereo", ticket: "Ticket · Biglietto",
  suitcase: "Valigia · Viaggi", tire: "Pneumatico · Gommista", medicalBag: "Borsa medica",
  wrench: "Chiave inglese", door: "Porta", coffee: "Tazza · Bar",
  storefront: "Shop · Negozio", house: "Casa", leaf: "Foglia", tools: "Chiave inglese e martello",
  stethoscope: "Stetoscopio", support: "Assistenza", truck: "Camion", joystick: "Joystick",
  question: "Punto interrogativo", racket: "Racchetta da tennis",
});
export const keyringSymbolKinds = Object.freeze(Object.keys(keyringSymbolNames));
// The outer contour is also the stencil. Inner details form closed printable shapes.
export const keyringSymbolArtwork = Object.freeze({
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
  },
  link: {
    outline: "M18 54 L36 36 Q44 28 54 30 L65 19 Q76 8 86 19 Q96 29 85 42 L65 62 Q57 70 46 68 L34 80 Q24 91 14 81 Q4 70 18 54Z",
    details: "M20 66 L33 53 Q37 49 41 53 Q45 57 41 61 L28 74 Q24 78 20 74 Q16 70 20 66Z M59 39 L72 26 Q76 22 80 26 Q84 30 80 34 L67 47 Q63 51 59 47 Q55 43 59 39Z",
  },
  car: {
    outline: "M11 54 Q11 41 24 37 L34 25 Q40 18 49 18 H61 Q71 18 77 28 L83 37 Q90 41 90 53 V66 Q90 73 82 73 H79 Q76 84 67 84 Q58 84 55 73 H44 Q41 84 32 84 Q22 84 19 73 Q11 72 11 65Z",
    details: "M33 40 L41 29 Q44 26 50 26 H60 Q65 26 68 31 L73 40Z",
  },
  sportsCar: {
    outline: "M8 57 Q10 48 22 45 L32 32 Q39 25 49 25 H65 Q76 25 82 35 L87 45 Q94 47 94 55 V66 Q94 71 87 71 H83 Q80 82 71 82 Q62 82 59 71 H40 Q37 82 28 82 Q19 82 16 71 H13 Q7 71 7 64Z",
    details: "M36 43 L42 35 Q45 32 50 32 H64 Q70 32 74 38 L78 43Z",
  },
  tools: {
    outline: "M14 69 L38 46 L25 33 L19 39 Q16 42 12 38 L7 33 Q4 30 8 26 L28 7 Q32 4 36 8 L42 14 Q45 17 42 21 L37 26 L50 39 L63 27 Q61 17 68 12 Q74 8 80 10 L73 20 L82 27 L91 19 Q95 27 90 34 Q85 42 75 42 L62 53 L85 75 Q90 80 85 86 L81 90 Q76 95 70 89 L50 67 L26 90 Q20 96 14 90 L9 85 Q4 79 14 69Z",
  },
  stethoscope: {
    outline: "M23 16 Q29 16 29 22 Q29 26 25 29 V40 Q25 53 38 53 Q51 53 51 40 V29 Q47 26 47 22 Q47 16 53 16 Q59 16 60 22 V40 Q60 58 44 63 V65 Q44 76 55 76 Q66 76 67 66 V62 Q63 59 63 53 Q63 44 72 44 Q82 44 82 53 Q82 61 76 63 V67 Q74 86 55 86 Q35 86 34 65 V63 Q15 60 15 40 V23 Q15 16 23 16Z",
    details: "M75.5 53 A3.5 3.5 0 1 1 68.5 53 A3.5 3.5 0 1 1 75.5 53Z",
  },
  support: {
    outline: "M15 47 Q15 13 50 13 Q85 13 85 47 Q91 49 91 57 V67 Q91 75 82 76 Q75 87 59 87 H51 Q45 87 45 81 Q45 75 51 75 H59 Q65 75 69 71 V55 Q69 48 74 46 Q74 26 50 26 Q26 26 26 46 Q32 48 32 55 V68 Q32 76 24 76 H18 Q9 76 9 67 V57 Q9 50 15 47Z",
  },
  truck: {
    outline: "M9 29 Q9 21 17 21 H57 Q64 21 64 29 V38 H75 Q81 38 85 44 L92 56 V69 Q92 76 84 76 H80 Q78 85 68 85 Q58 85 55 76 H43 Q40 85 30 85 Q20 85 17 76 H15 Q8 76 8 69Z",
    details: "M67 46 H74 Q77 46 80 50 L85 58 H67Z",
  },
  joystick: {
    outline: "M62 27 Q62 35 55 39 V59 H71 Q80 59 85 67 L90 79 Q94 89 83 89 H17 Q6 89 10 79 L15 67 Q20 59 29 59 H43 V39 Q36 35 36 27 Q36 14 49 14 Q62 14 62 27Z",
    details: "M76 75 A5 5 0 1 1 66 75 A5 5 0 1 1 76 75Z M34 75 A5 5 0 1 1 24 75 A5 5 0 1 1 34 75Z",
  },
  question: {
    outline: "M90 50 A40 40 0 1 1 10 50 A40 40 0 1 1 90 50Z",
    details: "M35 35 Q36 24 51 24 Q65 24 67 35 Q69 45 58 51 Q54 54 54 58 Q53 62 48 62 Q43 62 43 57 Q43 48 51 44 Q57 40 56 36 Q55 33 50 33 Q45 33 44 37 Q42 41 38 40 Q34 39 35 35Z M55.5 72 A6 6 0 1 1 43.5 72 A6 6 0 1 1 55.5 72Z",
  },
  racket: {
    outline: "M30 57 Q22 45 31 29 Q42 11 65 10 Q83 10 89 24 Q95 41 81 56 Q70 68 53 68 L34 89 Q28 96 20 90 Q13 84 20 76 L35 60Z",
    details: "M48 29 Q53 24 60 23 L60 32 H46Z M67 22 Q75 23 78 29 L77 34 H67Z M42 41 H58 V53 Q49 56 44 51 Q41 48 42 41Z M66 41 H75 Q72 49 65 52Z",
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
});
export const keyringSymbolModeNames = Object.freeze({ outline: "Contorno", fill: "Riempimento", cut: "Formina" });
export const keyringSymbolModes = Object.freeze(Object.keys(keyringSymbolModeNames));
export const keyringSymbolFaces = Object.freeze(["front", "back"]);
export const keyringSymbolLimit = 4;
export const keyringSymbolSizes = Object.freeze(["medium", "large", "logotype"]);
export const keyringStoredSymbolSizes = Object.freeze([...keyringTextSizes, "logotype"]);
export const keyringSymbolSizeNames = Object.freeze({ ...keyringTextSizeNames, logotype: "Logotipo" });
export const keyringCutSymbolSize = "medium";
export const keyringLogotypeWidthLimits = Object.freeze({ min: 96, max: 420 });
export const keyringSymbolWidths = Object.freeze({ small: .43, medium: .61, large: .81 });
export const keyringSymbolBackingRatio = .38;
export function keyringSymbolStrokeWidth(symbol) {
  // The stethoscope's narrow tubing and legacy small symbols need more clearance inside the outline.
  if (symbol.relief === "flat" || symbol.size === "small") return .036;
  return symbol.kind === "stethoscope" ? Math.min(.056, keyringSymbolWidth(symbol) * .06) : .056;
}
export const keyringSymbolHasBacking = ({ kind, mode, relief }) =>
  kind === "instagram" && mode === "fill" && relief === "raised";
export const keyringSymbolWidth = (symbol) => symbol.size === "logotype"
  ? (symbol.widthHundredths ?? 0) / 100 : keyringSymbolWidths[symbol.size];
export function keyringSymbolRadius(symbol) {
  const width = keyringSymbolWidth(symbol);
  if (symbol.size !== "logotype") return width * .63 + .02;
  // Logotypes use a tighter envelope around the artwork, including the outline stroke.
  return width * (symbol.kind === "smile" ? .4 : .55) + .04;
}
export const defaultKeyringLettering = Object.freeze({ size: "medium", orientation: "horizontal", relief: "flat", font: "helvetica", x: 0, y: 0 });

const letteringAreas = {
  rectangle: [2.55, 1.45, 0], square: [2.08, 1.85, 0], circle: [1.92, 1.67, 0],
  triangle: [1.45, .78, -.45], ellipse: [2.65, 1.18, 0], heart: [1.73, 1.06, -.18],
  star: [1.14, .78, -.015], hexagon: [1.78, 1.48, 0], cube: [1.65, 1.52, 0],
  tree: [1.38, .86, -.17], gift: [2.42, 1.42, -.24],
};
const letteringHeights = { small: .22, medium: .34, large: .48 };
export const keyringLetterSpacing = -.015;
export const keyringLetterStackStep = .94;

export function keyringTypeface(lettering) {
  return lettering.relief === "raised" ? "bold" : lettering.font ?? defaultKeyringLettering.font;
}

export function keyringLetteringLayout(shape, lettering, text, hasLogo = false) {
  const [areaWidth, fullHeight, areaCenter] = letteringAreas[shape];
  const areaHeight = fullHeight * (hasLogo ? .45 : 1);
  const centerY = areaCenter - (fullHeight - areaHeight) / 2;
  const unit = lettering.relief === "raised" ? .62 : letteringHeights[lettering.size];
  const vertical = lettering.orientation === "vertical";
  const followsLongSide = vertical && (shape === "rectangle" || shape === "ellipse");
  const width = Math.min(followsLongSide ? areaHeight : areaWidth, vertical ? unit * 1.35 : Math.max(unit, text.length * unit * .84));
  const height = Math.min(followsLongSide ? areaWidth : areaHeight, vertical ? Math.max(unit, text.length * unit * 1.32) : unit);
  const travelX = (areaWidth - (followsLongSide ? height : width)) / 2;
  const travelY = (areaHeight - (followsLongSide ? width : height)) / 2;
  const rotation = followsLongSide ? -Math.PI / 2 : 0;
  return { x: travelX * lettering.x / 100, y: centerY + travelY * lettering.y / 100, width, height, rotation, centerY, travelX, travelY };
}

export function keyringLogoLayout(shape, hasText) {
  const [width, height, centerY] = letteringAreas[shape];
  return { width: width * .86, height: height * (hasText ? .51 : .9), y: centerY + (hasText ? height * .24 : 0) };
}
const availableSizes = Object.freeze({
  flat: keyringTextSizes, raised: Object.freeze(["large"]), recessed: Object.freeze(["small", "medium"]),
});
export const keyringSizesForRelief = (relief = defaultKeyringLettering.relief) => availableSizes[relief];

const option = (id, label, x, y) => ({ id, label, x, y });
const sides = [
  option("top", "Centro in alto", 0, 1), option("right", "Centro a destra", 1, 0),
  option("bottom", "Centro in basso", 0, -1), option("left", "Centro a sinistra", -1, 0),
];
const corners = (x, y) => [
  option("top-right", "Angolo in alto a destra", x, y), option("top-left", "Angolo in alto a sinistra", -x, y),
  option("bottom-right", "Angolo in basso a destra", x, -y), option("bottom-left", "Angolo in basso a sinistra", -x, -y),
];
const polygonSideHoles = points => points.map(({ x, y }, index) => {
  const next = points[(index + 1) % points.length];
  return option(`edge-${index + 1}`, `Metà lato ${index + 1}`, x + next.x, y + next.y);
});
const starAngles = Array.from({ length: 10 }, (_, index) => Math.PI / 2 - index * Math.PI / 5);
export const keyringStarPoints = Object.freeze(starAngles.map((angle, index) => {
  const radius = index % 2 === 0 ? 1.95 : 1.02;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}));
const starHoles = keyringStarPoints.filter((_, index) => index % 2 === 0)
  .map(({ x, y }, index) => option(`point-${index + 1}`, `Punta ${index + 1}`, x, y))
  .concat(polygonSideHoles(keyringStarPoints));
export const keyringHexagonPoints = Object.freeze(Array.from({ length: 6 }, (_, index) => {
  const angle = (1 - index) * Math.PI / 3;
  return { x: Math.cos(angle) * 1.84, y: Math.sin(angle) * 1.84 };
}));
const hexagonHoles = keyringHexagonPoints
  .map(({ x, y }, index) => option(`corner-${index + 1}`, `Angolo ${index + 1}`, x, y))
  .concat(polygonSideHoles(keyringHexagonPoints));
const holes = {
  rectangle: [...corners(1.9, 1.325), ...sides],
  square: [...corners(1, 1), ...sides],
  circle: sides,
  triangle: [
    option("top-point", "Punta in alto", 0, 1), option("bottom-right", "Angolo in basso a destra", 1.86, -1.38),
    option("bottom-left", "Angolo in basso a sinistra", -1.86, -1.38), sides[2],
    option("upper-left-edge", "Metà lato sinistro", -.93, .24), option("upper-right-edge", "Metà lato destro", .93, .24),
  ],
  ellipse: sides,
  heart: [
    option("curve-right", "Curva in alto a destra", 1, .82), option("curve-left", "Curva in alto a sinistra", -1, .82),
    option("bottom-point", "Punta in basso", 0, -1), sides[1], sides[3],
  ],
  star: starHoles,
  hexagon: hexagonHoles,
  tree: [option("top-point", "Punta in alto", 0, 1),
    option("bottom-right", "Ramo in basso a destra", 1.8, -1.14),
    option("bottom-left", "Ramo in basso a sinistra", -1.8, -1.14), sides[2]],
  gift: [option("top-right", "Angolo in alto a destra", 1.82, .9),
    option("top-left", "Angolo in alto a sinistra", -1.82, .9),
    option("bottom-right", "Angolo in basso a destra", 1.56, -1.62),
    option("bottom-left", "Angolo in basso a sinistra", -1.56, -1.62)],
  cube: [...corners(1, 1), ...sides],
};
export function keyringHoleOptions(shape) { return holes[shape]; }
export function keyringHoleName(shape, id) { return holes[shape].find(option => option.id === id)?.label; }
export const keyringHoleIds = Object.freeze([...new Set(Object.values(holes).flatMap(options => options.map(option => option.id)))]);

export const keyringHoleRadius = .16;
const holeInset = .32;
const outlineCache = new Map();
const mix = (from, to, fraction) => ({
  x: from.x + (to.x - from.x) * fraction,
  y: from.y + (to.y - from.y) * fraction,
});

function roundedPolygon(points, radius) {
  return points.flatMap((point, index) => {
    const previous = points[(index + points.length - 1) % points.length];
    const next = points[(index + 1) % points.length];
    const start = mix(point, previous, radius / Math.hypot(point.x - previous.x, point.y - previous.y));
    const end = mix(point, next, radius / Math.hypot(point.x - next.x, point.y - next.y));
    return Array.from({ length: 9 }, (_, step) => {
      const t = step / 8;
      return mix(mix(start, point, t), mix(point, end, t), t);
    });
  });
}

function heartOutline() {
  const curves = [
    [{ x: .13, y: .72 }, { x: .42, y: 1.37 }, { x: .92, y: 1.37 }],
    [{ x: 1.44, y: 1.37 }, { x: 1.86, y: 1.04 }, { x: 1.86, y: .55 }],
    [{ x: 1.86, y: -.09 }, { x: 1.1, y: -.66 }, { x: .09, y: -1.32 }],
    [{ x: .052, y: -1.345 }, { x: .028, y: -1.36 }, { x: 0, y: -1.36 }],
  ];
  let start = { x: 0, y: .72 };
  const rightSide = [start];
  for (const [first, second, end] of curves) {
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      const middle = mix(first, second, t);
      const nearStart = mix(mix(start, first, t), middle, t);
      const nearEnd = mix(middle, mix(second, end, t), t);
      rightSide.push(mix(nearStart, nearEnd, t));
    }
    start = end;
  }
  return rightSide.concat(rightSide.slice(1, -1).reverse().map(({ x, y }) => ({ x: -x, y })));
}

const points = coordinates => coordinates.map(([x, y]) => ({ x, y }));
const treeOutline = roundedPolygon(points([
  [0, 1.97], [-1.07, .85], [-.66, .85], [-1.50, -.05], [-1.03, -.05], [-1.97, -1.15],
  [-.43, -1.15], [-.43, -1.69], [.43, -1.69], [.43, -1.15], [1.97, -1.15],
  [1.03, -.05], [1.50, -.05], [.66, .85], [1.07, .85],
]), .14);
const giftOutline = roundedPolygon(points([
  [-1.61, -1.62], [1.61, -1.62], [1.61, .3], [1.86, .3], [1.86, .91], [.86, .91],
  [1.16, 1.28], [1.12, 1.64], [.81, 1.81], [.49, 1.76], [0, 1.43],
  [-.49, 1.76], [-.81, 1.81], [-1.12, 1.64], [-1.16, 1.28], [-.86, .91], [-1.86, .91],
  [-1.86, .3], [-1.61, .3],
]), .14);
const giftRibbons = [
  roundedPolygon(points([
    [-.22, -1.48], [.22, -1.48], [.22, -.22], [1.47, -.22], [1.47, .19], [.22, .19],
    [.22, .86], [-.22, .86], [-.22, .19], [-1.47, .19], [-1.47, -.22], [-.22, -.22],
  ]), .055),
  roundedPolygon(points([
    [0, 1.29], [.45, 1.58], [.77, 1.68], [.99, 1.56], [1.02, 1.33], [.79, 1.03],
    [.43, 1], [0, 1.13], [-.43, 1], [-.79, 1.03], [-1.02, 1.33], [-.99, 1.56],
    [-.77, 1.68], [-.45, 1.58],
  ]), .095),
];

export function keyringAllowsLettering(shape, face) { return shape !== "gift" || face === "back"; }
export function keyringFaceDecoration(shape, face) { return shape === "gift" && face === "front" ? giftRibbons : []; }

export function keyringOutline(shape) {
  const cached = outlineCache.get(shape);
  if (cached) return cached;
  let points;
  if (shape === "heart") {
    points = heartOutline();
  } else if (shape === "circle" || shape === "ellipse") {
    points = Array.from({ length: 80 }, (_, index) => {
      const angle = index * Math.PI / 40;
      return { x: (shape === "ellipse" ? 2 : 1.8) * Math.cos(angle), y: (shape === "ellipse" ? 1.24 : 1.8) * Math.sin(angle) };
    });
  } else if (shape === "triangle") {
    points = roundedPolygon([{ x: 0, y: 1.92 }, { x: -1.91, y: -1.38 }, { x: 1.91, y: -1.38 }], .22);
  } else if (shape === "star") {
    points = roundedPolygon(keyringStarPoints, .135);
  } else if (shape === "hexagon") {
    points = roundedPolygon(keyringHexagonPoints, .19);
  } else if (shape === "tree" || shape === "gift") {
    points = shape === "tree" ? treeOutline : giftOutline;
  } else {
    const x = shape === "rectangle" ? 1.9 : shape === "cube" ? 1.325 : 1.6;
    const y = shape === "square" ? 1.6 : 1.325;
    points = roundedPolygon([{ x: -x, y: -y }, { x, y: -y }, { x, y }, { x: -x, y }], shape === "cube" ? .21 : .4);
  }
  outlineCache.set(shape, points);
  return points;
}

export const keyringDepth = (shape) => shape === "cube" ? 2.65 : .13;
const cross = (ax, ay, bx, by) => ax * by - ay * bx;
const holeCache = new Map();

function createHolePositions(shape) {
  const points = keyringOutline(shape);
  const edges = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    return { ...point, dx: next.x - point.x, dy: next.y - point.y };
  });
  return keyringHoleOptions(shape).map(option => {
    const length = Math.hypot(option.x, option.y);
    const dx = option.x / length, dy = option.y / length;
    let edgeDistance = Infinity;
    for (const edge of edges) {
      const determinant = cross(dx, dy, edge.dx, edge.dy);
      if (Math.abs(determinant) < 1e-9) continue;
      const distance = cross(edge.x, edge.y, edge.dx, edge.dy) / determinant;
      const along = cross(edge.x, edge.y, dx, dy) / determinant;
      if (distance > 0 && along >= -1e-8 && along <= 1 + 1e-8) edgeDistance = Math.min(edgeDistance, distance);
    }
    let distance = edgeDistance - holeInset;
    // At acute corners keep the same clearance to both edges.
    for (; distance > 0; distance -= .015) {
      const x = dx * distance, y = dy * distance;
      const clear = edges.every(edge => {
        const t = Math.max(0, Math.min(1, ((x - edge.x) * edge.dx + (y - edge.y) * edge.dy) / (edge.dx ** 2 + edge.dy ** 2)));
        return Math.hypot(x - edge.x - t * edge.dx, y - edge.y - t * edge.dy) >= holeInset;
      });
      if (clear) break;
    }
    return { id: option.id, x: dx * distance, y: dy * distance, dx, dy, reach: edgeDistance - distance };
  });
}

export function keyringHoles(shape) {
  const cached = holeCache.get(shape);
  if (cached) return cached;
  const holes = createHolePositions(shape);
  holeCache.set(shape, holes);
  return holes;
}

function signedContourClearance(outline, x, y) {
  let inside = false;
  let distance = Infinity;
  for (let index = 0; index < outline.length; index++) {
    const a = outline[index], b = outline[(index + 1) % outline.length];
    const dx = b.x - a.x, dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared) continue;
    const position = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared));
    distance = Math.min(distance, Math.hypot(x - a.x - dx * position, y - a.y - dy * position));
    if ((a.y > y) !== (b.y > y) && x < a.x + dx * (y - a.y) / dy) inside = !inside;
  }
  return inside ? distance : -distance;
}

export function keyringSymbolFitsSurface(shape, holeId, symbol) {
  const { x, y } = symbol;
  if (symbol.size === "logotype") {
    const width = symbol.widthHundredths;
    if (symbol.mode === "cut" || x !== 0 || y !== 0 || !Number.isInteger(width)
        || width < keyringLogotypeWidthLimits.min || width > keyringLogotypeWidthLimits.max) return false;
  } else if (symbol.widthHundredths !== undefined) return false;
  const centerX = x / 100, centerY = y / 100;
  const radius = keyringSymbolRadius(symbol);
  const cut = symbol.mode === "cut";
  // Earlier saved carts may still contain small cutouts.
  if (cut && ((symbol.size !== keyringCutSymbolSize && symbol.size !== "small") || symbol.relief !== "flat"
      || Math.hypot(centerX, centerY) < .81 + radius))
    return false;
  const holes = keyringHoles(shape);
  const hole = holes.find(point => point.id === holeId) ?? holes[0];
  if (Math.hypot(centerX - hole.x, centerY - hole.y) < keyringHoleRadius + radius + .14) return false;
  const edgeDistance = signedContourClearance(keyringOutline(shape), centerX, centerY);
  if (edgeDistance < radius + .1 || (cut && edgeDistance > radius + .28)) return false;
  const decoration = keyringFaceDecoration(shape, cut ? "front" : symbol.face);
  return decoration.every(loop => signedContourClearance(loop, centerX, centerY) <= -radius - .07);
}

export function keyringSymbolsOverlap(a, b) {
  return (a.face === b.face || a.mode === "cut" || b.mode === "cut") &&
    Math.hypot(a.x - b.x, a.y - b.y) / 100 < keyringSymbolRadius(a) + keyringSymbolRadius(b) + .08;
}

function symbolPositionLabel(symbol) {
  const x = symbol.face === "back" ? -symbol.x : symbol.x;
  const vertical = symbol.y > 25 ? "in alto" : symbol.y < -25 ? "in basso" : "";
  const horizontal = x > 25 ? "a destra" : x < -25 ? "a sinistra" : "";
  return [vertical, horizontal].filter(Boolean).join(" ") || "al centro";
}

const limits = {
  rectangle: [[18, 15, 10], [10, 7, 5]], square: [[16, 12, 8], [11, 8, 5]],
  circle: [[14, 10, 7], [10, 7, 5]], triangle: [[12, 8, 5], [7, 5, 3]],
  ellipse: [[17, 12, 8], [8, 6, 4]], heart: [[13, 9, 6], [8, 6, 4]],
  star: [[10, 7, 5], [7, 5, 3]], hexagon: [[14, 10, 7], [10, 7, 5]],
  cube: [[12, 9, 6], [10, 7, 5]], tree: [[10, 7, 5], [6, 4, 3]], gift: [[16, 12, 8], [9, 6, 4]],
};
export const keyringMaxTextLength = 20;
export function keyringTextLimit(shape, orientation, size, relief = defaultKeyringLettering.relief) {
  const original = limits[shape][orientation === "vertical" ? 1 : 0][keyringTextSizes.indexOf(size)];
  return original + (relief === "raised" ? 0 : orientation === "horizontal" && size !== "large" ? 2 : 1);
}
export const keyringLetteringPattern = /^[A-Za-zÀ-ÖØ-öø-ÿ0-9 .!?&+@#'_-]+$/u;
export function cleanKeyringLettering(text) {
  return text.normalize("NFC").replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9 .!?&+@#'_-]/gu, "");
}

export function keyringDesignLabels(shape, inscription, details) {
  const faceLabel = (label, text, style) => {
    if (!text) return undefined;
    const attributes = style && [
      keyringTextOrientationNames[style.orientation].toLowerCase(), keyringTextSizeNames[style.size].toLowerCase(),
      style.relief && keyringReliefNames[style.relief],
      style.relief === "raised" ? keyringRaisedFontName : style.font && keyringFontNames[style.font],
    ].filter(Boolean);
    return attributes?.length ? `${label} «${text}» · ${attributes.join(", ")}` : `${label} «${text}»`;
  };
  const hole = details.hole && keyringHoleName(shape, details.hole);
  return [
    keyringShapeNames[shape],
    hole && `Foro · ${hole}`,
    keyringAllowsLettering(shape, "front") && faceLabel("Fronte", inscription, details.front),
    faceLabel("Retro", details.back?.text, details.back),
    ...((details.symbols ?? []).map((symbol, index) => [
      `Simbolo ${index + 1}`, keyringSymbolNames[symbol.kind], keyringSymbolModeNames[symbol.mode],
      keyringSymbolSizeNames[symbol.size], symbol.mode !== "cut" && keyringReliefNames[symbol.relief],
      `${symbol.face === "front" ? "Fronte" : "Retro"} ${symbolPositionLabel(symbol)}`,
    ].filter(Boolean).join(" · "))),
  ].filter(Boolean);
}
