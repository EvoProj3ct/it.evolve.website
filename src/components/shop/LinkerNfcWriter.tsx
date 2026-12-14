"use client";

import Link from "next/link";
import { ArrowLeft, Check, LockKeyhole, Nfc, QrCode, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ProductMark } from "./ProductMark";
import { shopRanks } from "./ShopRankGhost";
import controls from "./Storefront.module.css";
import styles from "./LinkerNfcWriter.module.css";

type NfcReader = new () => {
  write(message: { records: { recordType: "url"; data: string }[] }, options: { overwrite: boolean; signal: AbortSignal }): Promise<void>;
};
type Feedback = { kind: "waiting" | "success" | "error" | "invalid" | "notice"; message: string };
const personalSpaceRank = shopRanks[2];

function getReader() {
  if (!window.isSecureContext || window.top !== window) return;
  const Reader = (window as Window & { NDEFReader?: NfcReader }).NDEFReader;
  return typeof Reader === "function" ? Reader : undefined;
}

function parseLink(value: string) {
  const input = value.trim();
  if (!input || /[\s\\\u0000-\u001f\u007f]/u.test(input)) return null;
  const address = /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`;
  if (!/^https?:\/\//i.test(address)) return null;
  try {
    const url = new URL(address);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

function writeError(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Consenti l’accesso all’NFC nel browser e riprova.";
  if (name === "NotSupportedError" || name === "NotReadableError")
    return "Verifica che l’NFC sia attivo e che il tag di e-linker sia riscrivibile.";
  return "Scrittura non riuscita. Tieni fermo il portachiavi vicino al telefono e riprova. Se il link è lungo, prova con uno più breve.";
}

function pageUrl() {
  return window.location.origin + window.location.pathname;
}

export function LinkerNfcWriter() {
  const [link, setLink] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const activeWrite = useRef<AbortController | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const waiting = feedback?.kind === "waiting";

  useEffect(() => {
    setAvailable(!!getReader());
    return () => {
      const pending = activeWrite.current;
      activeWrite.current = null;
      pending?.abort();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeWrite.current || available !== true) return;
    const Reader = getReader();
    if (!Reader) {
      setAvailable(false);
      return;
    }
    const url = parseLink(link);
    if (!url) {
      setFeedback({ kind: "invalid", message: "Inserisci un indirizzo web valido, per esempio https://esempio.it." });
      field.current?.focus();
      return;
    }
    const controller = new AbortController();
    activeWrite.current = controller;
    setFeedback({ kind: "waiting", message: "Avvicina e-linker al retro del telefono e tienilo fermo fino alla conferma." });
    try {
      await new Reader().write({ records: [{ recordType: "url", data: url }] }, { overwrite: true, signal: controller.signal });
      if (activeWrite.current === controller)
        setFeedback({ kind: "success", message: "Link scritto su e-linker." });
    } catch (error) {
      if (activeWrite.current === controller)
        setFeedback(controller.signal.aborted ? { kind: "notice", message: "Scrittura annullata." } : { kind: "error", message: writeError(error) });
    } finally {
      if (activeWrite.current === controller) activeWrite.current = null;
    }
  }

  return <main id="shop-content" className={styles.page}>
    <div className={styles.content}>
      <Link href="/shop/e-linker/documentazione" className={styles.back}><ArrowLeft size={16} aria-hidden="true" /> Torna alla guida</Link>
      <div className={styles.heading}>
        <h1>Configura e-linker<span>.</span></h1>
        <ProductMark product="e-linker" className={styles.mark} />
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <label htmlFor="linker-nfc-url">Link da scrivere</label>
        <input ref={field} id="linker-nfc-url" className={styles.field} type="text" inputMode="url"
          autoCapitalize="none" autoComplete="url" spellCheck={false} placeholder="https://esempio.it" required
          value={link} readOnly={waiting} aria-invalid={feedback?.kind === "invalid" || undefined}
          aria-describedby={feedback?.kind === "invalid" ? "linker-nfc-feedback" : undefined}
          onChange={event => { setLink(event.target.value); setFeedback(null); }} />
        <div className={styles.actions}>
          <button type="submit" className={controls.primary} disabled={available !== true || waiting}
            aria-describedby={available === false ? "linker-nfc-handoff" : undefined}>
            {waiting ? "Scrittura in corso…" : "Scrivi su e-linker"} <Nfc size={18} aria-hidden="true" />
          </button>
          {waiting && <button type="button" className={controls.secondary} onClick={() => activeWrite.current?.abort()}>Annulla</button>}
        </div>
        {available === false && <div className={styles.handoff}>
          <Smartphone size={22} aria-hidden="true" />
          <div>
            <p id="linker-nfc-handoff">Per iniziare la scrittura, apri questa pagina in Chrome su un telefono Android con NFC attivo. Inquadra il QR con la fotocamera del telefono per arrivare direttamente qui.</p>
            <button type="button" className={controls.secondary} aria-expanded={qrUrl !== null} aria-controls="linker-nfc-qr"
              onClick={() => setQrUrl(current => current ? null : pageUrl())}>
              {qrUrl ? "Nascondi QR" : "Accedi con QR"} <QrCode size={16} aria-hidden="true" />
            </button>
            <div id="linker-nfc-qr" hidden={!qrUrl}>
              {qrUrl && <div className={styles.qr}>
                <QRCodeSVG value={qrUrl} size={208} marginSize={4} bgColor="#fff" fgColor="#101914" title="QR per aprire Configura e-linker" />
              </div>}
            </div>
          </div>
        </div>}
        {available === true && <p className={styles.hint}>Il nuovo link sostituisce quello già presente sul tag NFC NTAG215.</p>}
        <div id="linker-nfc-feedback" className={styles.feedback} role="status">
          {feedback && <p data-kind={feedback.kind}>
            {feedback.kind === "success" && <Check size={18} aria-hidden="true" />}
            {feedback.message}
          </p>}
        </div>
        <div className={styles.personalSpace}>
          <button type="button" className={controls.secondary} disabled aria-describedby="linker-nfc-personal-space">
            Collega Spazio Personale <LockKeyhole size={15} aria-hidden="true" />
          </button>
          <p id="linker-nfc-personal-space" className={styles.hint}>Si sblocca al livello {personalSpaceRank.level} · {personalSpaceRank.name}</p>
        </div>
      </form>
    </div>
  </main>;
}
