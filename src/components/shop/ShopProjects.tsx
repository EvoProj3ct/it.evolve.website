"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Download, Eye, RefreshCw, RotateCcw, ShoppingCart } from "lucide-react";
import { defaultKeyringLettering, keyringColorName, keyringHoleOptions, keyringShapeNames } from "@evolve/ecommerce-server/keyring-design";
import { isLinkerOfferKind, linkerBundleSize } from "@evolve/ecommerce-server/keyring-offers";
import { projectSchema, projectsSchema, savedIdeasSchema, type KeyringProject, type PersonalizationSummary, type ProjectFiles, type SavedIdea } from "@/lib/ecommerce/contracts";
import { errorText, storefrontGet, storefrontMutate } from "@/lib/ecommerce/browser";
import { saveIdeaAfterLogin } from "@/lib/ecommerce/project-ideas";
import { shopApi, useShopStore } from "@/lib/ecommerce/shop-store";
import { ConfiguredPurchase } from "./ConfiguredPurchase";
import type { ProductConfiguration } from "./products";
import { ShopPageHeader } from "./ShopPreviewShared";
import common from "./CommercePreview.module.css";
import styles from "./Storefront.module.css";
import projects from "./ShopProjects.module.css";

const ProductScene = dynamic(() => import("./ProductScene"), {
  ssr: false, loading: () => <span className={projects.sceneLoading}>Caricamento anteprima…</span>,
});

const labels = {
  approved: "Approvati",
  designing: "In progettazione",
  awaiting_approval: "Richieste di approvazione",
} as const;
const phaseLabels = {
  generating: "File in preparazione", designing: "In progettazione", awaiting_approval: "In attesa della tua risposta",
  approved: "Approvato", failed: "File da verificare",
} as const;

export function ProjectColors({ baseColor, detailColor }: { baseColor: string; detailColor: string }) {
  return <dl className={projects.colorGrid}>
    {([["Base", baseColor], ["Scritta e simboli", detailColor]] as const).map(([label, color]) => {
      return <div key={label}><dt>{label}</dt><dd><i style={{ backgroundColor: color }} aria-hidden="true" />
        {keyringColorName(color) ?? "Colore personalizzato"}</dd></div>;
    })}
  </dl>;
}

function configuredKeyring(value: PersonalizationSummary | undefined): ProductConfiguration | null {
  const details = value?.details;
  if (!value?.color || !details || !("shape" in details)) return null;
  return {
    primary: value.color, secondary: details.secondaryColor,
    shape: details.shape, text: value.inscription ?? "", logo: null,
    keyring: {
      hole: details.hole ?? keyringHoleOptions(details.shape)[0].id,
      front: details.front ?? defaultKeyringLettering,
      back: { ...defaultKeyringLettering, text: "", ...details.back },
      symbols: details.symbols?.map(({ x, y, ...symbol }) => ({ ...symbol, position: { x, y } })),
    },
  };
}

export function ProjectPreview({ project, orderLine, lineNumber, guest = false, label = "Visualizza progetto" }: {
  project: Pick<ProjectFiles, "id" | "title" | "hasStl" | "configuration" | "proposalPreview"> & { hasLogo?: boolean };
  orderLine?: { orderId: string; lineId: string };
  lineNumber?: number; label?: string; guest?: boolean;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reset, setReset] = useState(0);
  const savedModel = useMemo(() => configuredKeyring(project.configuration), [project.configuration]);
  const proposal = project.proposalPreview ?? !!project.hasLogo;
  const readOrder = open && !proposal && !savedModel ? orderLine : undefined;
  const order = shopApi.endpoints.order.useQuery(readOrder ? readOrder.orderId : skipToken);
  const liveProject = order.currentData?.projects?.find(entry => entry.id === project.id);
  const showProposal = liveProject?.proposalPreview ?? proposal;
  const orderConfiguration = order.currentData?.lines.find(line => line.lineId === orderLine?.lineId)?.personalization;
  const model = useMemo(() => showProposal ? null : savedModel ?? configuredKeyring(orderConfiguration), [savedModel, orderConfiguration, showProposal]);
  if (!project.hasStl && !model && !orderLine) return null;
  const suffix = lineNumber === undefined ? "" : ` · ${lineNumber}`;
  return <div className={projects.preview}>
    <button type="button" className={common.textLink} aria-expanded={open} aria-controls={panelId} onClick={() => {
      setFailed(false);
      setOpen(!open);
    }}><Eye size={16} aria-hidden="true" />{open ? "Chiudi anteprima" : label}{suffix}</button>
    <div id={panelId} hidden={!open}>
      {open && (readOrder && !order.currentData && !order.error ? <p role="status">Caricamento anteprima…</p>
      : model ? <div className={projects.scene}>
        <ProductScene product="e-linker" configuration={model} withChain={false} playing={false} reset={reset} />
        <button type="button" className={projects.sceneReset} onClick={() => setReset(value => value + 1)} aria-label="Ripristina la vista">
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </div> : showProposal && project.hasStl && !failed ? <figure>
        <Image unoptimized src={`/api/ecommerce/v1${guest ? "/guest" : ""}/projects/${project.id}/file?asset=preview`} width={720} height={265}
          alt={`Anteprima di ${project.title}`} onError={() => setFailed(true)} />
      </figure> : <p role="status">Anteprima non disponibile.</p>)}
    </div>
  </div>;
}

function ProjectPurchase({ projectId, productPublicId, kind, reorder }: {
  projectId: string; productPublicId?: string; kind: unknown; reorder?: boolean;
}) {
  const panel = useId();
  const [open, setOpen] = useState(false);
  if (!isLinkerOfferKind(kind)) return null;
  return <div className={projects.purchase}>
    <button type="button" className={styles.secondary} aria-expanded={open} aria-controls={panel} onClick={() => setOpen(value => !value)}>
      {open ? "Chiudi" : reorder ? "Ordina di nuovo" : "Scegli la quantità"} <ShoppingCart size={16} aria-hidden="true" />
    </button>
    <div id={panel} hidden={!open}>
      {open && <ConfiguredPurchase kind={kind} buttonClass={styles.primary} sourceProject={{ id: projectId, productPublicId }} />}
    </div>
  </div>;
}

function SavedIdeas({ refresh }: { refresh: number }) {
  const [items, setItems] = useState<SavedIdea[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError("");
    setCursor(null);
    async function load() {
      try {
        const result = await storefrontGet("/projects/ideas", savedIdeasSchema, controller.signal);
        if (controller.signal.aborted) return;
        setItems(result.items);
        setCursor(result.nextCursor);
        const saved = await saveIdeaAfterLogin();
        if (saved && !controller.signal.aborted)
          setItems(current => [saved, ...current.filter(idea => idea.id !== saved.id)]);
      } catch (reason) {
        if (!controller.signal.aborted) setError(errorText(reason));
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);
  async function more() {
    if (!cursor || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await storefrontGet(`/projects/ideas?cursor=${encodeURIComponent(cursor)}`, savedIdeasSchema);
      setItems(current => [...current, ...result.items.filter(idea => !current.some(known => known.id === idea.id))]);
      setCursor(result.nextCursor);
    } catch (reason) { setError(errorText(reason)); }
    finally { setBusy(false); }
  }
  return <section id="idee-salvate" className={`${projects.group} ${projects.savedIdeas}`} aria-labelledby="idee-salvate-titolo">
    <h2 id="idee-salvate-titolo">Idee salvate</h2>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {busy && !items.length && <p role="status">Caricamento idee…</p>}
    {!busy && !error && !items.length && <Link href="/shop/e-linker#configura" className={common.textLink}>
      Configura un e-linker <ArrowRight size={15} />
    </Link>}
    {items.map(idea => {
      const design = idea.configuration;
      const model = configuredKeyring(design);
      if (!model) return null;
      const kind = design.details?.kind;
      const title = `e-linker · ${keyringShapeNames[model.shape]}`;
      const bundle = linkerBundleSize(kind);
      return <article key={idea.id} className={projects.card}>
        <header><h3>{title}</h3>{bundle && <span>Bundle da {bundle}</span>}</header>
        <ProjectColors baseColor={model.primary} detailColor={model.secondary} />
        <ProjectPreview project={{ id: idea.id, title, hasStl: false, configuration: design }} />
        <ProjectPurchase projectId={idea.id} productPublicId={idea.productPublicId} kind={kind} />
      </article>;
    })}
    {cursor && <button type="button" className={styles.secondary} disabled={busy} onClick={() => void more()}>
      {busy ? "Caricamento…" : "Carica altre idee"}
    </button>}
  </section>;
}

export function ProjectReview({ project, onChanged, guest = false }: { project: KeyringProject; onChanged: (next: KeyringProject) => void; guest?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remaining = 2 - project.corrections.length;
  async function review(action: "approve" | "revise", note?: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await storefrontMutate(`${guest ? "/guest" : ""}/projects/${project.id}`, "POST", {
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
    <SavedIdeas refresh={refresh} />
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
          <ProjectColors baseColor={project.baseColor} detailColor={project.detailColor} />
          <ProjectPreview key={`${project.id}:${project.revision}`} project={{
            ...project,
            proposalPreview: project.proposalPreview ?? (project.custom && (project.phase === "awaiting_approval" || project.phase === "approved")),
          }} orderLine={{ orderId: project.orderId, lineId: project.lineId }}
            label={project.phase === "awaiting_approval" ? "Visualizza proposta" : project.custom && project.phase === "designing"
              ? "Visualizza la base di partenza" : undefined} />
          {project.phase === "approved" && <ProjectPurchase projectId={project.id} productPublicId={project.productPublicId}
            kind={project.configuration?.details?.kind} reorder />}
          {project.hasLogo && <a className={common.textLink} href={`/api/ecommerce/v1/projects/${project.id}/file?asset=logo`}>
            <Download size={15} aria-hidden="true" />Scarica il logo caricato
          </a>}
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
