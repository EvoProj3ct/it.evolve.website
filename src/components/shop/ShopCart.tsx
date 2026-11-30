"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { PublicCatalogList } from "@evolve/ecommerce-server/catalog";
import { cartLineKey, money, type Cart, type CheckoutOptions } from "@/lib/ecommerce/contracts";
import { errorText, StorefrontError, subscribeSession } from "@/lib/ecommerce/browser";
import { importGuestCart, saveAccountCart } from "@/lib/ecommerce/cart";
import { useGuestCart } from "@/lib/ecommerce/guest-cart";
import { cachedShopData, shopApi, shopQueryError, shopReads, useShopStore, type ShopStore } from "@/lib/ecommerce/shop-store";
import { useStorefrontResource } from "./useStorefrontResource";
import { CartProductArtwork, ResourceFeedback, ShopPageHeader } from "./ShopPreviewShared";
import { BundleContents, PersonalizationText } from "./ShopPersonalization";
import { ShopGuestCart } from "./ShopGuestCart";
import { ShopCartFaq } from "./ShopCartFaq";
import styles from "./CommercePreview.module.css";
import live from "./Storefront.module.css";

const guestCartResource = { cart: null, policy: null, policyError: "", importError: null };

async function readCart(store: ShopStore, signal: AbortSignal, refresh: boolean) {
  let accountCart: Cart;
  try {
    accountCart = await shopReads.cart(store, refresh);
  } catch (error) {
    if (!(error instanceof StorefrontError) || error.code !== "LOGIN_REQUIRED") throw error;
    return guestCartResource;
  }
  signal.throwIfAborted();
  const { cart, importError } = await importGuestCart(accountCart, signal);
  let policy: CheckoutOptions | null = null;
  let policyError = "";
  if (cart.items.length) {
    try {
      policy = await shopReads.checkoutOptions(store, refresh);
    } catch (error) {
      signal.throwIfAborted();
      policyError = errorText(error);
    }
  }
  return { cart, policy, policyError, importError };
}
type DraftLine = { id: string; quantity: number };

function hasListingChange(item: Cart["items"][number]) {
  return item.state === "changed" || (item.currentListingRevision !== undefined && item.listingRevision !== item.currentListingRevision);
}

export function ShopCart() {
  const store = useShopStore();
  const load = useCallback((signal: AbortSignal, refresh: boolean) => readCart(store, signal, refresh), [store]);
  const state = store.getState();
  const cartQuery = shopApi.endpoints.cart.select()(state);
  const cachedCart = cachedShopData(cartQuery);
  const cartReadError = cartQuery.error && shopQueryError(cartQuery.error);
  const knownGuest = cartReadError instanceof StorefrontError && cartReadError.code === "LOGIN_REQUIRED";
  const cachedPolicy = cachedShopData(shopApi.endpoints.checkoutOptions.select()(state)) ?? null;
  const cached = cachedCart ? { cart: cachedCart, policy: cachedPolicy, policyError: "", importError: null }
    : knownGuest ? guestCartResource : undefined;
  const resource = useStorefrontResource(load, cached);
  const { reload } = resource;
  const guestLines = useGuestCart();
  const [edit, setEdit] = useState<{ cart: Cart; draft: DraftLine[]; reviewed: boolean }>();
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);
  const [saveError, setSaveError] = useState("");
  const [products, setProducts] = useState<PublicCatalogList["items"]>([]);
  const cart = resource.data?.cart;
  const hasItems = !!cart?.items.length;
  useEffect(() => {
    if (!hasItems) {
      setProducts([]);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    void shopReads.catalog(store, "limit=50")
      .then(({ items }) => { if (!signal.aborted) setProducts(items); })
      .catch(() => {});
    return () => controller.abort();
  }, [hasItems, store]);
  useEffect(() => { setEdit(undefined); }, [cart]);
  useEffect(() => subscribeSession(reason => { if (reason === "changed") reload(); }), [reload]);
  const items = new Map(cart?.items.map(item => [cartLineKey(item), item]));
  const initialDraft = cart?.items.map(item => ({ id: cartLineKey(item), quantity: item.quantity })) ?? [];
  const activeEdit = edit?.cart === cart ? edit : undefined;
  const draft = activeEdit?.draft ?? initialDraft;
  const reviewed = activeEdit?.reviewed ?? false;
  function hasQuantityChange(lines: DraftLine[]) {
    return lines.length !== initialDraft.length || lines.some(line => line.quantity !== items.get(line.id)?.quantity);
  }
  const dirty = hasQuantityChange(draft);
  const retained = draft.map(line => items.get(line.id)!);
  const changed = retained.some(hasListingChange);
  const unavailable = retained.some(item => item.state === "unavailable");
  const maxQuantity = resource.data?.policy?.maxQuantity ?? 1000;
  const canEdit = cart?.status === "active" && !saving && !resource.refreshing;

  async function updateCart(nextDraft: DraftLine[], confirmPrices = reviewed) {
    if (!cart || !canEdit || lock.current) return;
    setEdit({ cart, draft: nextDraft, reviewed: confirmPrices });
    setSaveError("");
    const nextItems = nextDraft.map(line => items.get(line.id)!);
    const pricesChanged = nextItems.some(hasListingChange);
    if (nextItems.some(item => item.state === "unavailable") || (pricesChanged && !confirmPrices)) return;
    if (!hasQuantityChange(nextDraft) && !pricesChanged) return;

    lock.current = true;
    setSaving(true);
    try {
      const saved = await saveAccountCart({
        cartPublicId: cart.id,
        expectedRevision: cart.revision,
        items: nextDraft.map((line, index) => {
          const source = nextItems[index];
          return {
            productPublicId: source.productPublicId,
            personalizationId: source.personalizationId,
            quantity: line.quantity,
            listingRevision: (confirmPrices ? source.currentListingRevision : source.listingRevision)!,
          };
        }),
      });
      resource.setData(current => current?.cart && current.cart.id === cart.id && current.cart.revision === cart.revision
        ? { ...current, cart: saved } : current);
    } catch (error) {
      setSaveError(error instanceof StorefrontError && error.code === "CART_CHANGED"
        ? "Il carrello è cambiato. Controlla le quantità aggiornate e riprova la modifica."
        : errorText(error));
      // When existing lines are over a new limit, several edits may be needed before the cart can be saved.
      if (cart.requiresReview && error instanceof StorefrontError && ["CART_LIMIT", "AMOUNT_LIMIT"].includes(error.code)) return;
      setEdit(undefined);
      resource.reload();
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
  function changeQuantity(id: string, amount: number) {
    void updateCart(draft.map(line => line.id === id ? { ...line, quantity: amount } : line));
  }
  const ready = !!cart && canEdit && !!draft.length && !cart.requiresReview && !dirty && !!resource.data?.policy && !resource.error && !guestLines.length;
  return <main id="shop-content" className={styles.page}>
    <ShopPageHeader title="Il tuo carrello" />
    <ResourceFeedback busy={resource.busy} error={resource.error} reload={resource.reload} next="/carrello" />
    {resource.data && !cart && <ShopGuestCart />}
    {cart && guestLines.length > 0 && <ShopGuestCart importError={resource.data?.importError} retry={resource.reload} />}
    {cart && <div className={styles.cartGrid}><section className={styles.cartContent} aria-label="Prodotti nel carrello"><div className={styles.listHeading}><span>Le tue scelte</span><span>Lordo IVA inclusa</span></div>
      {saving && <p className={live.help} role="status">Aggiornamento del carrello…</p>}
      {saveError && <p className={live.error} role="alert">{saveError}</p>}
      {cart.status === "converted" && <p className={live.notice}>Questo carrello è già diventato un ordine.{cart.convertedOrderPublicId && <Link href={`/account/ordini/${cart.convertedOrderPublicId}`}>Apri l’ordine <ArrowRight size={15} /></Link>}</p>}
      {cart.status === "expired" && <p className={live.notice}>Il carrello è scaduto. Riparti dagli articoli attualmente pubblicati nello shop.</p>}
      {cart.requiresReview && <p className={live.notice}>Controlla i prezzi aggiornati e correggi le righe segnalate prima di procedere.</p>}
      {draft.length ? <ul className={styles.cartList}>{draft.map(line => {
        const item = items.get(line.id)!;
        const published = products.find(product => product.id === item.productPublicId);
        const artwork = <CartProductArtwork product={published} personalization={item.personalization} />;
        return <li key={line.id} className={`${styles.cartItem} ${live.liveCartItem}`}>
          {published ? <Link className={styles.cartArtLink} href={`/negozio/${published.slug}`} aria-label={`Scopri ${published.name}`}>{artwork}</Link> : artwork}
          <div className={styles.itemContent}><div className={styles.itemTitle}><div><h2>{line.quantity > 1 && <strong className={live.cartMultiplier}>{line.quantity}×</strong>}{item.title || "Prodotto non disponibile"}<span>.</span></h2>{item.code && <p>{item.code}</p>}</div><span className={styles.itemPrice}>{item.totals ? money(item.totals.grossMinor) : "—"}</span></div>
          {item.price && <p className={live.help}>{money(item.price.unitMinor)} cad. · {item.price.taxMode === "inclusive" ? "IVA inclusa" : "IVA esclusa"}</p>}
          <BundleContents components={item.components} quantity={line.quantity} />
          {item.personalization && <PersonalizationText value={item.personalization} quantity={line.quantity} showBundle={!item.components} />}
          {item.state !== "available" && <p className={live.lineWarning}>{item.state === "changed" ? "Prezzo o scheda aggiornati: controlla il prezzo attuale e riconferma." : item.state === "limit_exceeded" ? "Quantità o importo oltre i limiti: modifica il carrello." : "Articolo non disponibile: rimuovilo prima di procedere."}</p>}
          <div className={styles.itemTools}>
            <div className={styles.quantity} role="group" aria-label={`Quantità di ${item.title || "prodotto"}`}>
              <button type="button" disabled={!canEdit || line.quantity <= 1 || item.state === "unavailable"} aria-label="Diminuisci quantità" onClick={() => changeQuantity(line.id, line.quantity - 1)}><Minus size={13} /></button>
              <span>{line.quantity}</span>
              <button type="button" disabled={!canEdit || line.quantity >= maxQuantity || item.state === "unavailable"} aria-label="Aumenta quantità" onClick={() => changeQuantity(line.id, line.quantity + 1)}><Plus size={13} /></button>
            </div>
            <button type="button" disabled={!canEdit} className={styles.removeItem} onClick={() => void updateCart(draft.filter(value => value.id !== line.id))}><Trash2 size={14} /><span>Rimuovi</span></button>
          </div>
        </div></li>;
      })}</ul> : <div className={styles.emptyState}><span className={styles.emptyIcon}><ShoppingBag size={30} strokeWidth={1} /></span><h2>Spazio alla prossima idea<span>.</span></h2><Link className={styles.textLink} href="/shop/e-linker">Esplora gli oggetti <ArrowUpRight size={16} /></Link></div>}
      {changed && <label className={live.check}><input type="checkbox" checked={reviewed} onChange={event => void updateCart(draft, event.target.checked)} disabled={!canEdit} /><span>Ho controllato i prodotti aggiornati e confermo i nuovi prezzi e le schede.</span></label>}
      {dirty && unavailable && <p className={live.lineWarning}>Rimuovi gli altri articoli non disponibili per applicare le modifiche.</p>}
      <ShopCartFaq />
      <Link href="/shop/e-linker" className={styles.continueLink}>Continua a esplorare <ArrowUpRight size={16} /></Link>
    </section><aside className={styles.cartAside}><div className={styles.summaryCard}><div className={styles.summaryTop}><h2>Riepilogo<span>.</span></h2><ShoppingBag size={22} strokeWidth={1.3} /></div><dl className={styles.summaryCosts}><div><dt>Imponibile</dt><dd>{cart.previewTotals ? money(cart.previewTotals.netMinor) : "—"}</dd></div><div><dt>IVA</dt><dd>{cart.previewTotals ? money(cart.previewTotals.taxMinor) : "—"}</dd></div><div><dt>Consegna</dt><dd>Al riepilogo finale</dd></div></dl><div className={styles.summaryTotal}><span>Anteprima articoli</span><strong>{cart.previewTotals ? money(cart.previewTotals.grossMinor) : "—"}</strong></div>{ready ? <Link href="/checkout" className={live.primary}>Procedi al riepilogo <ArrowRight size={17} /></Link> : <button type="button" className={styles.checkoutButton} disabled>Procedi al riepilogo <ArrowRight size={17} /></button>}<p className={styles.summaryNote}>Consegna e totale definitivo vengono confermati nel riepilogo.</p>{resource.data?.policyError && <p className={live.lineWarning}>{resource.data.policyError}</p>}</div></aside></div>}
  </main>;
}
