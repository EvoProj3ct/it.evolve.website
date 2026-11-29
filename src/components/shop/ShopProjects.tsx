"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Download, RefreshCw } from "lucide-react";
import { projectSchema, projectsSchema, type KeyringProject, type ProjectFiles } from "@/lib/ecommerce/contracts";
import { errorText, storefrontGet, storefrontMutate } from "@/lib/ecommerce/browser";
import { shopApi, useShopStore } from "@/lib/ecommerce/shop-store";
import { ShopPageHeader } from "./ShopPreviewShared";
import common from "./CommercePreview.module.css";
import styles from "./Storefront.module.css";
import projects from "./ShopProjects.module.css";

const labels = {
  approved: "Approvati",
  designing: "In progettazione",
  awaiting_approval: "Richieste di approvazione",
} as const;
const phaseLabels = {
  generating: "File in preparazione", designing: "In progettazione", awaiting_approval: "In attesa della tua risposta",
  approved: "Approvato", failed: "File da verificare",
} as const;

export function ProjectDownloadLinks({ project, stlLabel = "Scarica STL", onlyStl = false, lineNumber }: {
  project: ProjectFiles; stlLabel?: string; onlyStl?: boolean; lineNumber?: number;
}) {
  const path = `/api/ecommerce/v1/projects/${project.id}/file`;
  const suffix = lineNumber === undefined ? "" : ` · ${lineNumber}`;
  const files = [
    ...(project.hasStl ? [{ key: "stl", label: project.hasDetailStl ? "STL base" : stlLabel }] : []),
    ...(project.hasDetailStl ? [{ key: "detail", label: "STL dettagli" }] : []),
    ...(!onlyStl && project.hasColors ? [{ key: "colors", label: "Scheda colori" }] : []),
    ...(!onlyStl && project.hasLogo ? [{ key: "logo", label: "Scarica logo" }] : []),
  ];
  if (!files.length) return null;
  return <div className={projects.files}>{files.map(file => <a key={file.key} href={`${path}?asset=${file.key}`}
    className={common.textLink} title={`${file.label} · ${project.title}`}>
    <Download size={15} aria-hidden="true" />{file.label}{suffix}
  </a>)}</div>;
}

function ProjectReview({ project, onChanged }: { project: KeyringProject; onChanged: (next: KeyringProject) => void }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remaining = 2 - project.corrections.length;
  async function review(action: "approve" | "revise", note?: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await storefrontMutate(`/projects/${project.id}`, "POST", {
        action, revision: project.revision, ...(note !== undefined && { note }),
      }, projectSchema);
      onChanged(next);
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusy(false); }
  }
  function correct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note") ?? "").trim();
    if (note) void review("revise", note);
  }
  return <div className={projects.review}>
    <p>{remaining ? `Hai ancora ${remaining} ${remaining === 1 ? "correzione" : "correzioni"}` : "Hai usato entrambe le correzioni. Puoi approvare questa proposta."}</p>
    <div className={projects.actions}>
      <button type="button" className={styles.primary} disabled={busy} onClick={() => void review("approve")}>
        Approva il progetto <ArrowRight size={16} />
      </button>
      {remaining > 0 && <button type="button" className={styles.secondary} aria-expanded={editing} disabled={busy}
        onClick={() => setEditing(value => !value)}>Chiedi una correzione</button>}
    </div>
    {editing && remaining > 0 && <form onSubmit={correct} className={styles.form}>
      <label>Che cosa vuoi cambiare? <textarea name="note" required maxLength={1000} rows={3} disabled={busy} /></label>
      <button type="submit" className={styles.secondary} disabled={busy}>Invia la nota <ArrowRight size={16} /></button>
    </form>}
    {error && <p className={styles.error} role="alert">{error}</p>}
  </div>;
}

export function ShopProjects() {
  const store = useShopStore();
  const [items, setItems] = useState<KeyringProject[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError("");
    storefrontGet("/projects", projectsSchema, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setItems(result.items);
      setCursor(result.nextCursor);
    }).catch(reason => {
      if (!controller.signal.aborted) { setItems([]); setCursor(null); setError(errorText(reason)); }
    }).finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [refresh]);
  async function more() {
    if (!cursor || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await storefrontGet(`/projects?cursor=${encodeURIComponent(cursor)}`, projectsSchema);
      setItems(previous => [...previous, ...result.items.filter(item => !previous.some(known => known.id === item.id))]);
      setCursor(result.nextCursor);
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusy(false); }
  }
  function changed(next: KeyringProject) {
    setItems(previous => previous.map(item => item.id === next.id ? next : item));
    store.dispatch(shopApi.util.invalidateTags(["Orders"]));
  }
  return <main id="shop-content" className={common.page}>
    <ShopPageHeader title="I tuoi progetti" />
    <div className={common.panelHeading}>
      <Link href="/account" className={common.textLink}>Torna al profilo <ArrowRight size={14} /></Link>
      <button className={styles.secondary} type="button" disabled={busy} onClick={() => setRefresh(value => value + 1)}>
        <RefreshCw size={15} /> Aggiorna
      </button>
    </div>
    {busy && !items.length && <p role="status">Caricamento progetti…</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {!busy && !error && !items.length && <p className={styles.notice}>I tuoi progetti e-linker compariranno qui dopo il pagamento.</p>}
    {(Object.keys(labels) as (keyof typeof labels)[]).map(group => {
      const matches = items.filter(project => project.phase === group || (group === "designing" && ["failed", "generating"].includes(project.phase)));
      return !!matches.length && <section key={group} className={projects.group}>
        <h2>{labels[group]}</h2>
        {matches.map(project => <article className={projects.card} key={project.id}>
          <header><div>
            <h3>{project.title}</h3>
            <Link href={`/account/ordini/${project.orderId}`} className={common.textLink}>{project.orderNumber} <ArrowRight size={14} /></Link>
          </div><span>{phaseLabels[project.phase]}</span></header>
          <dl className={projects.colorGrid}>
            {([["Base", project.baseColor], ["Scritta e simboli", project.detailColor]] as const).map(([label, color]) =>
              <div key={label}><dt>{label}</dt><dd><i style={{ backgroundColor: color }} aria-hidden="true" />{color}</dd></div>)}
          </dl>
          <ProjectDownloadLinks project={project} stlLabel={project.custom && project.phase === "designing" ? "Scarica STL di partenza" :
            project.phase === "awaiting_approval" ? "Scarica STL della proposta" : "Scarica STL"} />
          {!!project.corrections.length && <details>
            <summary>Correzioni inviate</summary>
            <ol>{project.corrections.map((note, index) => <li key={index}>{note}</li>)}</ol>
          </details>}
          {project.phase === "awaiting_approval" && project.reviewOpen &&
            <ProjectReview key={project.revision} project={project} onChanged={changed} />}
        </article>)}
      </section>;
    })}
    {cursor && <button type="button" className={styles.secondary} disabled={busy} onClick={() => void more()}>
      {busy ? "Caricamento…" : "Carica altri progetti"}
    </button>}
  </main>;
}
