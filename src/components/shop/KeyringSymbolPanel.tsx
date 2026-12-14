import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  keyringCutSymbolSize, keyringReliefForFace, keyringReliefNames, keyringReliefs, keyringSymbolKinds, keyringSymbolLimit, keyringSymbolModeNames,
  keyringSymbolModes, keyringSymbolNames, keyringSymbolSizeNames, keyringSymbolSizes, type KeyringFace,
  type KeyringRelief, type KeyringSymbolChoice, type KeyringSymbolKind, type KeyringSymbolMode, type KeyringSymbolSize,
} from "@evolve/ecommerce-server/keyring-design";
import { keyringSymbolArtwork, keyringSymbolVisibleOn } from "./keyringSymbols";
import type { KeyringSymbolDraft } from "./products";
import styles from "./Shop.module.css";

const businessSymbols = new Set<KeyringSymbolKind>([
  "suitcase", "tire", "medicalBag", "wrench", "door", "coffee", "storefront", "house", "leaf",
  "tools", "stethoscope", "support", "truck",
]);

function SymbolIcon({ kind, mode = "fill" }: { kind: KeyringSymbolKind; mode?: KeyringSymbolMode }) {
  const { outline, details } = keyringSymbolArtwork[kind];
  return <svg viewBox="0 0 100 100" aria-hidden="true" width="25" height="25">
    {mode === "outline" ? <>
      <path d={outline} stroke="currentColor" strokeWidth="6" strokeLinejoin="round" fill="none" />
      {details && <path d={details} fill="currentColor" fillRule="evenodd" />}
    </> : <path d={mode === "cut" ? outline : `${outline} ${details ?? ""}`} fill="currentColor" fillRule="evenodd" />}
  </svg>;
}

export function KeyringSymbolPanel({ face, symbols, selection, canUseLogotype, hasLettering, onSelect, onRemove, onChange }: {
  face: KeyringFace;
  symbols: readonly KeyringSymbolDraft[];
  selection?: number;
  canUseLogotype: boolean;
  hasLettering: boolean;
  onSelect: (index?: number) => void;
  onRemove: (index: number) => void;
  onChange: (next: readonly KeyringSymbolDraft[]) => void;
}) {
  const [showBusiness, setShowBusiness] = useState(false);
  const palette = keyringSymbolKinds.filter(kind => businessSymbols.has(kind) === showBusiness);
  const onFace = symbols.flatMap((symbol, index) => keyringSymbolVisibleOn(symbol, face) ? [{ symbol, index }] : []);
  const active = onFace.find(entry => entry.index === selection);
  const full = symbols.length >= keyringSymbolLimit;

  function add(kind: KeyringSymbolKind) {
    if (full) return;
    onSelect(symbols.length);
    onChange([...symbols, { kind, face, mode: "fill", size: "medium", relief: "flat" }]);
  }

  function update(patch: Partial<KeyringSymbolChoice>) {
    if (!active) return;
    const symbol = { ...active.symbol, ...patch };
    symbol.relief = keyringReliefForFace(symbol.face, symbol.relief);
    onChange(symbols.map((previous, index) => index === active.index ? symbol : previous));
  }

  function changeMode(mode: KeyringSymbolMode) {
    update(mode === "cut" ? { mode, size: keyringCutSymbolSize, relief: "flat" } : { mode, face });
  }

  return <>
    <div className={styles.keyringSymbolCategories} role="group" aria-label="Categorie dei simboli">
      <button type="button" aria-pressed={!showBusiness} onClick={() => setShowBusiness(false)}>Generali</button>
      <button type="button" aria-pressed={showBusiness} onClick={() => setShowBusiness(true)}>Attività</button>
    </div>
    <div className={styles.keyringSymbolPalette} role="group" aria-label="Aggiungi un simbolo">
      {palette.map(kind => <button type="button" key={kind} disabled={full} onClick={() => add(kind)}
        aria-label={`Aggiungi ${keyringSymbolNames[kind]}`} title={keyringSymbolNames[kind]}>
        <SymbolIcon kind={kind} />
      </button>)}
    </div>
    {full && <p className={styles.keyringSymbolHint}>Massimo {keyringSymbolLimit} simboli tra fronte e retro.</p>}
    {active && <>
      {onFace.length > 1 && <div className={styles.keyringSymbolList} role="group" aria-label="Simboli inseriti su questa faccia">
        {onFace.map(({ symbol, index }) => <button type="button" key={index} aria-pressed={active.index === index}
          aria-label={`Seleziona simbolo ${index + 1}, ${keyringSymbolNames[symbol.kind]}`}
          onClick={() => onSelect(index)}><SymbolIcon kind={symbol.kind} mode={symbol.mode} /><span>{index + 1}</span></button>)}
      </div>}
      <div className={styles.keyringSymbolSelection}>
        <strong>{keyringSymbolNames[active.symbol.kind]}</strong>
        <button type="button" aria-label={`Rimuovi ${keyringSymbolNames[active.symbol.kind]}`}
          onClick={() => onRemove(active.index)}><Trash2 size={15} aria-hidden="true" /></button>
      </div>
      <div className={styles.keyringLetterOptions}>
        <label>Modalità<select value={active.symbol.mode} onChange={event => changeMode(event.target.value as KeyringSymbolMode)}>
          {keyringSymbolModes.map(mode => <option key={mode} value={mode}>{keyringSymbolModeNames[mode]}</option>)}
        </select></label>
        <label>Grandezza<select value={active.symbol.size} disabled={active.symbol.mode === "cut"}
          onChange={event => {
            const size = event.target.value as KeyringSymbolSize;
            if (size !== "logotype" || canUseLogotype) update({ size });
          }}>
          {(active.symbol.mode === "cut" ? [keyringCutSymbolSize] : keyringSymbolSizes)
            .map(size => <option key={size} value={size} disabled={size === "logotype" && !canUseLogotype}>{keyringSymbolSizeNames[size]}</option>)}
        </select></label>
        {active.symbol.mode === "cut" ? <p className={styles.keyringSymbolHint}>Ritaglio vicino al bordo, visibile da entrambe le facce.</p>
          : <>
            {!canUseLogotype && <p className={styles.keyringSymbolHint}>
              {hasLettering ? "Cancella la scritta per usare Logotipo." : "Libera spazio al centro per usare Logotipo."}
            </p>}
            <label>Rilievo<select value={keyringReliefForFace(face, active.symbol.relief)} disabled={face === "back"}
              onChange={event => update({ relief: event.target.value as KeyringRelief })}>
              {face === "back" ? <option value="flat">Al piatto</option>
                : keyringReliefs.map(relief => <option key={relief} value={relief}>{keyringReliefNames[relief]}</option>)}
            </select></label>
          </>}
      </div>
    </>}
  </>;
}
