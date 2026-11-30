"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, Check, Minus, Plus, ShoppingCart } from "lucide-react";
import type { ConfiguratorKind, PublicCatalogProduct } from "@evolve/ecommerce-server/catalog";
import { isLinkerOfferKind, linkerBundleSize } from "@evolve/ecommerce-server/keyring-offers";
import { GhostLoading } from "@/components/GhostLoading";
import { money, publicIdSchema, type PersonalizationInput, type SaveIdea } from "@/lib/ecommerce/contracts";
import { addCatalogProduct } from "@/lib/ecommerce/cart";
import { errorText, hidesPreviousData, loginHref, StorefrontError, subscribeSession } from "@/lib/ecommerce/browser";
import { readCatalogSnapshot } from "@/lib/ecommerce/catalog-snapshot";
import { cachedShopData, shopApi, shopReads, useShopStore } from "@/lib/ecommerce/shop-store";
import { keepIdeaForLogin, saveShopIdea } from "@/lib/ecommerce/project-ideas";
import type { LogoAsset } from "./products";
import { BundleContents } from "./ShopPersonalization";
import common from "./CommercePreview.module.css";
import styles from "./Storefront.module.css";

export function configuratorHref(kind: ConfiguratorKind, id: string) {
  const page = kind.startsWith("e-disk") ? "e-disk" : isLinkerOfferKind(kind) ? "e-linker" : kind;
  const bundle = kind === "e-disk-bundle";
  const hash = kind === "e-disk-disc" ? "incidi" : bundle ? "offerta-edisk" : linkerBundleSize(kind) ? "offerta-e-linker" : "configura";
  return `/shop/${page}?articolo=${id}&tipo=${kind}${bundle ? "&offerta=bundle" : ""}#${hash}`;
}

async function rasterLogo(logo: LogoAsset) {
  const localUrl = logo.kind === "svg" ? URL.createObjectURL(new Blob([logo.data], { type: "image/svg+xml" })) : null;
  try {
    const image = new Image();
    image.src = localUrl ?? logo.data;
    await image.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context || !image.naturalWidth || !image.naturalHeight) throw new Error();
    for (const size of [512, 384, 256, 192, 128, 96]) {
      const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = canvas.toDataURL("image/png").split(",")[1];
      if (png && png.length <= 16384) return png;
    }
    throw new Error();
  } catch {
    throw new StorefrontError("Usa un logo più semplice per aggiungerlo al carrello.", 400, "PERSONALIZATION_INVALID");
  } finally {
    if (localUrl) URL.revokeObjectURL(localUrl);
  }
}

export function ConfiguredPurchase({ kind, prepare, disabled, buttonClass, saveIdeaClass, sourceProject }: {
  kind: ConfiguratorKind;
  disabled?: boolean;
  buttonClass: string;
  saveIdeaClass?: string;
  prepare?: () => Omit<PersonalizationInput, "logo"> & { logoAsset?: LogoAsset | null };
  sourceProject?: { id: string; productPublicId?: string };
}) {
  const router = useRouter();
  const store = useShopStore();
  const [products, setProducts] = useState<PublicCatalogProduct[]>([]);
  const [selected, setSelected] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [cursor, setCursor] = useState("");
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const lastRetry = useRef(0);
  const [catalogError, setCatalogError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [outcome, setOutcome] = useState<"added" | "review" | null>(null);
  const [savingIdea, setSavingIdea] = useState(false);
  const [ideaSaved, setIdeaSaved] = useState(false);
  const [ideaError, setIdeaError] = useState("");
  const [loginDraft, setLoginDraft] = useState<SaveIdea>();
  const ideaLock = useRef(false);
  const pending = useRef<AbortController | null>(null);
  const product = selected ? products.find(item => item.id === selected) : products[0];
  const bundleSize = linkerBundleSize(kind);
  const linkerOffer = isLinkerOfferKind(kind);
  const components = product?.components;
  const isBundle = !!(components || bundleSize);
  const policy = shopApi.endpoints.checkoutOptions.useQueryState().data;
  const maxQuantity = policy?.maxQuantity ?? 1000;
  const selectedQuantity = linkerOffer || isBundle ? Math.min(quantity, maxQuantity) : 1;
  const totalPieces = selectedQuantity * (components?.reduce((total, item) => total + item.quantity, 0) ?? bundleSize ?? 1);
  const goToCheckout = outcome === "added";
  const sourceProductId = sourceProject?.productPublicId;
  const fromProject = !!sourceProject;

  useEffect(() => subscribeSession(() => {
    pending.current?.abort();
    setOutcome(null);
    setError("");
    setIdeaSaved(false);
    setIdeaError("");
    setLoginDraft(undefined);
  }), []);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (fromProject) void shopReads.checkoutOptions(store).catch(() => {});
  }, [fromProject, store]);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    if (sourceProductId) {
      setLoading(true);
      setCatalogError("");
      setProducts([]);
      setNext(null);
      void shopReads.catalogProduct(store, sourceProductId, true).then(item => {
        if (!signal.aborted && item.configurator === kind) setProducts([item]);
      }).catch(reason => {
        if (!signal.aborted && (!(reason instanceof StorefrontError) || reason.status !== 404)) setCatalogError(errorText(reason));
      }).finally(() => { if (!signal.aborted) setLoading(false); });
      return () => controller.abort();
    }
    const query = new URLSearchParams({ limit: "20", configurator: kind });
    if (cursor) query.set("cursor", cursor);
    const location = new URLSearchParams(window.location.search);
    const id = publicIdSchema.safeParse(!fromProject && location.get("tipo") === kind ? location.get("articolo") : null);
    const queryKey = query.toString();
    setLoading(true);
    setCatalogError("");
    const refresh = lastRetry.current !== retry;
    lastRetry.current = retry;
    let retryTimer: number | undefined;
    function show(items: PublicCatalogProduct[], nextCursor: string | null) {
      setProducts(current => {
        if (!cursor) return items;
        const byId = new Map(current.map(item => [item.id, item]));
        for (const item of items) byId.set(item.id, item);
        return Array.from(byId.values());
      });
      if (!cursor && id.success) setSelected(current => current || (items.some(item => item.id === id.data) ? id.data : ""));
      setNext(nextCursor);
    }
    async function load(canRetry: boolean, force: boolean) {
      try {
        const fresh = shopReads.catalog(store, queryKey, force);
        const state = store.getState();
        const entry = shopApi.endpoints.catalog.select(queryKey)(state);
        const snapshot = !entry.data && readCatalogSnapshot("catalog", queryKey);
        const cached = cachedShopData(entry) ?? (snapshot && snapshot.endpointName === "catalog" ? snapshot.value : undefined);
        const previous = cached?.items.filter(item => item.configurator === kind) ?? [];
        if (!cursor && id.success && !previous.some(item => item.id === id.data)) {
          const detail = shopApi.endpoints.catalogProduct.select(id.data)(state);
          const saved = !detail.data && readCatalogSnapshot("catalogProduct", id.data);
          const requested = cachedShopData(detail) ?? (saved && saved.endpointName === "catalogProduct" ? saved.value : undefined);
          if (requested?.configurator === kind) previous.unshift(requested);
        }
        if (previous.length && (cursor || !id.success || previous.some(item => item.id === id.data))) show(previous, cached?.nextCursor ?? null);
        const page = await fresh;
        if (signal.aborted) return;
        const items = page.items.filter(item => item.configurator === kind);
        const requested = !cursor && id.success && !items.some(item => item.id === id.data)
          ? await shopReads.catalogProduct(store, id.data, force).catch(() => null)
          : null;
        if (signal.aborted) return;
        if (requested?.configurator === kind && !items.some(item => item.id === requested.id)) items.unshift(requested);
        show(items, page.nextCursor);
      } catch (reason) {
        if (signal.aborted) return;
        if (hidesPreviousData(reason)) { setProducts([]); setNext(null); }
        if (canRetry && reason instanceof StorefrontError &&
            (reason.status === 0 || reason.status === 503 &&
              ["ATLAS_UNAVAILABLE", "ATLAS_SERVICE_REJECTED"].includes(reason.code))) {
          retryTimer = window.setTimeout(() => {
            retryTimer = undefined;
            void load(false, true);
          }, 600);
        } else setCatalogError(errorText(reason));
      } finally {
        if (!signal.aborted && retryTimer === undefined) setLoading(false);
      }
    }
    void load(true, refresh);
    return () => {
      controller.abort();
      window.clearTimeout(retryTimer);
    };
  }, [kind, cursor, retry, store, sourceProductId, fromProject]);

  async function preparePersonalization() {
    if (!prepare) return;
    const { logoAsset, ...options } = prepare();
    return { ...options, logo: logoAsset ? await rasterLogo(logoAsset) : undefined };
  }

  async function add(checkout = false) {
    if (!product || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError("");
    setOutcome(null);
    try {
      const options = await preparePersonalization();
      controller.signal.throwIfAborted();
      await addCatalogProduct(store, product, options, controller.signal, selectedQuantity, sourceProject?.id);
      if (!controller.signal.aborted) {
        setOutcome("added");
        if (checkout) router.push("/checkout");
      }
    } catch (reason) {
      if (reason instanceof StorefrontError && reason.status === 401) setError("La sessione è scaduta. Premi di nuovo per aggiungere al carrello.");
      else if (!controller.signal.aborted) {
        if (reason instanceof StorefrontError && (reason.status === 409 || reason.status === 0 || reason.status >= 500)) setOutcome("review");
        setError(errorText(reason));
      }
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }

  async function saveIdea() {
    if (!prepare || ideaLock.current) return;
    ideaLock.current = true;
    setSavingIdea(true);
    setIdeaSaved(false);
    setIdeaError("");
    setLoginDraft(undefined);
    let draft: SaveIdea | undefined;
    try {
      const personalization = await preparePersonalization();
      if (!personalization) return;
      draft = { productPublicId: product?.id, personalization };
      await saveShopIdea(draft);
      setIdeaSaved(true);
    } catch (reason) {
      if (draft && reason instanceof StorefrontError && reason.status === 401) setLoginDraft(draft);
      else setIdeaError(errorText(reason));
    } finally {
      ideaLock.current = false;
      setSavingIdea(false);
    }
  }

  const blocked = busy || loading || disabled || outcome === "review";
  function setOrderQuantity(next: (current: number) => number) {
    setQuantity(next);
    if (sourceProject && outcome === "added") setOutcome(null);
  }

  return <div className={styles.configuredPurchase}>
    {(products.length > 1 || products.length > 0 && !product) && <label>Articolo <select value={product?.id ?? ""} disabled={busy} onChange={event => {
      setSelected(event.target.value);
      setQuantity(1);
      if (sourceProject && outcome === "added") setOutcome(null);
    }}>
      {!product && <option value="" disabled>Scegli un articolo disponibile</option>}
      {products.map(item => <option key={item.id} value={item.id}>{item.name} · {money(item.price.unitGrossCents)}</option>)}
    </select></label>}
    {product && <><p>{product.name} · <strong>{money(product.price.unitGrossCents)}</strong>
      {isBundle ? " a confezione" : linkerOffer && " cad."} IVA inclusa
      {bundleSize && !components && <> · {bundleSize} pezzi per confezione</>}</p>
      <BundleContents components={components} />
      {(linkerOffer || isBundle) && <div className={styles.configuredQuantity}>
        <span>{isBundle ? "Confezioni" : "Quantità"}</span>
        <div className={common.quantity} role="group" aria-label={isBundle ? "Numero di confezioni" : "Numero di portachiavi"}>
          <button type="button" aria-label="Diminuisci quantità" disabled={busy || selectedQuantity <= 1}
            onClick={() => setOrderQuantity(current => Math.max(1, Math.min(current, maxQuantity) - 1))}><Minus size={14} /></button>
          <span>{selectedQuantity}</span>
          <button type="button" aria-label="Aumenta quantità" disabled={busy || selectedQuantity >= maxQuantity}
            onClick={() => setOrderQuantity(current => Math.min(maxQuantity, current + 1))}><Plus size={14} /></button>
        </div>
        <span className={styles.configuredQuantityTotal} aria-live="polite">
          {totalPieces.toLocaleString("it-IT")} {components ? "pezzi" : "portachiavi"} in tutto
        </span>
      </div>}
      {goToCheckout && <p role="status" className={styles.checkoutAdded}><Check size={16} aria-hidden="true" /> Aggiunto al carrello</p>}
      <div className={styles.configuredActions}>
        <button type="button" className={goToCheckout ? styles.secondary : buttonClass} disabled={blocked} onClick={() => void add()}>
          {busy ? "Aggiunta…" : goToCheckout ? "Aggiungi ancora" : sourceProject ? "Aggiungi al carrello"
            : isBundle ? "Aggiungi il bundle al carrello" : "Aggiungi la configurazione al carrello"} <ShoppingCart size={18} />
        </button>
        {goToCheckout ? <Link href="/checkout" prefetch={false} className={buttonClass}>Vai al checkout <ArrowRight size={18} /></Link>
          : sourceProject && <button type="button" className={styles.secondary} disabled={blocked} onClick={() => void add(true)}>
            Aggiungi e vai al checkout <ArrowRight size={16} />
          </button>}
      </div>
      {goToCheckout && <Link href="/carrello" prefetch={false} className={common.textLink}>Vedi il carrello <ArrowRight size={15} /></Link>}
    </>}
    {saveIdeaClass && <>
      <button type="button" onClick={() => void saveIdea()} className={saveIdeaClass} disabled={savingIdea || busy || disabled}>
        <Bookmark size={16} aria-hidden="true" /> {savingIdea ? "Salvataggio…" : "Salva la tua configurazione"}
      </button>
      {ideaSaved && <p role="status" className={styles.checkoutAdded}>
        <Check size={16} aria-hidden="true" /> Salvata in <Link href="/account/progetti#idee-salvate">Idee salvate</Link>
      </p>}
      {loginDraft && <Link href={loginHref("/account/progetti")} className={styles.secondary} onClick={event => {
        if (!keepIdeaForLogin(loginDraft)) {
          event.preventDefault();
          setIdeaError("Consenti la memoria di sessione del browser per conservare l’idea mentre accedi.");
        }
      }}>Accedi e salva l’idea <ArrowRight size={16} /></Link>}
      {ideaError && <p role="alert" className={styles.error}>{ideaError}</p>}
    </>}
    {loading && !products.length && <GhostLoading label="Caricamento articoli…" />}
    {catalogError && <p role="alert">{catalogError} <button type="button" onClick={() => setRetry(value => value + 1)}>Riprova</button></p>}
    {!loading && !catalogError && !product && <p>{sourceProductId ? "L’articolo di questa configurazione non è più acquistabile."
      : products.length ? "L’articolo selezionato non è più disponibile. Scegline uno dall’elenco." : bundleSize ? "Questo bundle non è ancora acquistabile online." : "Nessun articolo acquistabile è pubblicato per questo configuratore."}</p>}
    {next && <button type="button" className={styles.secondary} disabled={loading || busy} onClick={() => setCursor(next)}>Altri articoli</button>}
    {error && <p role="alert">{error}</p>}
    {outcome === "review" && <Link href="/carrello" className={styles.secondary}>Controlla il carrello <ArrowRight size={16} /></Link>}
    {outcome === "review" && <button type="button" className={styles.secondary} disabled={loading} onClick={() => {
      setOutcome(null);
      setError("");
      setCursor("");
      setRetry(value => value + 1);
    }}>Ricarica gli articoli</button>}
  </div>;
}
