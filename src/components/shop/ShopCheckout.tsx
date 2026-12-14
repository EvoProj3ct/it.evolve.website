"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { money, placedOrderSchema, quoteSchema, savedBillingSchema, type Account, type Quote, type QuoteInput } from "@/lib/ecommerce/contracts";
import { errorText, StorefrontError, storefrontMutate, subscribeSession } from "@/lib/ecommerce/browser";
import { cartChanged, importGuestCart, prepareGuestCheckout } from "@/lib/ecommerce/cart";
import { readGuestCart, removePurchasedGuestLines, useGuestCart } from "@/lib/ecommerce/guest-cart";
import { shopLegalPath } from "@/lib/ecommerce/legal-documents";
import { announceShopPreference, cacheShopEntries, cachedShopData, shopApi, shopReads, useShopStore, type ShopStore } from "@/lib/ecommerce/shop-store";
import { BundleContents, PersonalizationText } from "./ShopPersonalization";
import { OrderAddresses } from "./ShopAddress";
import { AddressFields, BillingFields, readAddressFields, readBillingFields } from "./ShopBillingFields";
import { CartProductArtwork, ResourceFeedback, ShopPageHeader } from "./ShopPreviewShared";
import { ShopPurchaseInformation } from "./ShopPurchaseInformation";
import { isLinkerOfferKind } from "@evolve/ecommerce-server/keyring-offers";
import { useStorefrontResource } from "./useStorefrontResource";
import common from "./CommercePreview.module.css";
import styles from "./Storefront.module.css";

const countryNames = new Intl.DisplayNames("it-IT", { type: "region" });
const paymentNames = { card: "Carte di credito e debito", paypal: "PayPal" };

async function loadCheckout(store: ShopStore, signal: AbortSignal, refresh: boolean, guest: boolean) {
  if (guest) {
    const guestLines = readGuestCart();
    const { cart, policy } = await prepareGuestCheckout(guestLines.filter(line => line.expiresAt > Date.now()), signal);
    return { account: null, cart, policy, link: null, billing: null, billingUnavailable: false, guestLines };
  }
  const [profile, accountCart, policy, link, savedBilling] = await Promise.all([
    shopReads.profile(store, refresh),
    shopReads.cart(store, refresh),
    shopReads.checkoutOptions(store, refresh),
    shopReads.customerLink(store, refresh),
    shopReads.billing(store, refresh).catch(error => {
      if (error instanceof StorefrontError && error.status === 401) throw error;
      return null;
    }),
  ]);
  signal.throwIfAborted();
  const { cart } = await importGuestCart(accountCart, signal);
  return { account: profile.account, cart, policy, link, billing: savedBilling?.billing, billingUnavailable: savedBilling === null };
}
export function ShopCheckout({ termsPath, termsVersion, guest }: { termsPath: string; termsVersion: string; guest: boolean }) {
  const store = useShopStore();
  const load = useCallback((signal: AbortSignal, refresh: boolean) => loadCheckout(store, signal, refresh, guest), [store, guest]);
  const state = store.getState();
  const profile = cachedShopData(shopApi.endpoints.profile.select()(state));
  const cart = cachedShopData(shopApi.endpoints.cart.select()(state));
  const policy = cachedShopData(shopApi.endpoints.checkoutOptions.select()(state));
  const link = cachedShopData(shopApi.endpoints.customerLink.select()(state));
  const savedBilling = cachedShopData(shopApi.endpoints.billing.select()(state));
  const cached = !guest && profile && cart && policy && link && savedBilling
    ? { account: profile.account, cart, policy, link, billing: savedBilling.billing, billingUnavailable: false }
    : undefined;
  const resource = useStorefrontResource<Awaited<ReturnType<typeof loadCheckout>>>(load, cached), router = useRouter();
  const guestCart = useGuestCart();
  const apiPrefix = guest ? "/guest" : "";
  const [guestKind, setGuestKind] = useState<Account["kind"]>("individual");
  const [discountInput, setDiscountInput] = useState("");
  const [billingSaveError, setBillingSaveError] = useState(false);
  const [physical, setPhysical] = useState(""), [service, setService] = useState("");
  const [selectedBillingCountry, setBillingCountry] = useState<string | null>(null), [shippingCountry, setShippingCountry] = useState("");
  const [sameAddress, setSameAddress] = useState(true), [accepted, setAccepted] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null), [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [uncertain, setUncertain] = useState(false);
  const lock = useRef(false), quoteIntent = useRef<{ signature: string; key: string } | null>(null), orderIntent = useRef<{ quoteId: string; key: string } | null>(null);
  const data = resource.data;
  const savedCountry = data?.billing?.address.country;
  const billingCountry = selectedBillingCountry ?? (savedCountry && data?.policy.countries.includes(savedCountry) ? savedCountry : "");
  useEffect(() => subscribeSession(() => {
    setBillingCountry(null);
    setShippingCountry("");
    setPhysical("");
    setService("");
    setDiscountInput("");
  }), []);
  useEffect(() => {
    setQuote(null); setAccepted(false); quoteIntent.current = null; orderIntent.current = null; setUncertain(false);
  }, [data?.account?.id, data?.cart.id, data?.cart.revision, data?.cart.requiresReview, data?.policy.revision, data?.link?.checkoutReady]);
  useEffect(() => { if (!quote) return; const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, [quote]);
  const selection = data?.policy.options.find(option => option.publicId === physical);
  const hasPhysical = !!data?.cart.items.some(item => item.kind === "physical");
  const hasService = !!data?.cart.items.some(item => item.kind === "service");
  const shipping = hasPhysical && selection?.mode === "shipping";
  const purchaseGrossMinor = data?.cart.previewTotals?.grossMinor ?? 0;
  const discountCode = discountInput.trim().toUpperCase();
  const physicalOptions = data?.policy.options.filter(option => option.mode !== "service" && data.cart.items.filter(item => item.kind === "physical").every(item => item.fulfillmentModes?.includes(option.mode))) || [];
  const serviceOptions = data?.policy.options.filter(option => option.mode === "service" && data.cart.items.filter(item => item.kind === "service").every(item => item.fulfillmentModes?.includes("service"))) || [];
  const shippingCountries = [...new Set(physicalOptions.filter(option => option.mode === "shipping").flatMap(option => option.countries))];
  const paymentMethods = data?.policy.paymentMethods?.map(method => paymentNames[method]);
  const account = data?.account ?? { kind: guestKind, name: "", email: "" };
  const cartReady = (guest ? data?.guestLines === guestCart : !guestCart.length) && !!data && data.cart.status === "active" && !!data.cart.id && data.cart.items.length > 0 && !data.cart.requiresReview && data.cart.items.every(item => item.state === "available");
  const remaining = quote ? Math.max(0, Math.ceil((new Date(quote.expiresAt).getTime() - now) / 1000)) : 0;
  const termsReady = Boolean(termsPath && termsVersion && quote);
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!data || !cartReady || data.link?.checkoutReady === false || lock.current || resource.refreshing) return;
    const form = new FormData(event.currentTarget);
    const billing = readBillingFields(form);
    const physicalOption = physicalOptions.find(option => option.publicId === physical);
    const serviceOption = serviceOptions.find(option => option.publicId === service);
    if (hasPhysical && !physicalOption || hasService && !serviceOption) { setError("Scegli le modalità di consegna o servizio."); return; }
    const selections = [hasPhysical ? physicalOption : undefined, hasService ? serviceOption : undefined]
      .flatMap(option => option ? [{ mode: option.mode, optionPublicId: option.publicId }] : []);
    const billingInput: QuoteInput["billing"] = {
      ...billing, kind: account.kind,
      email: data.account?.email ?? String(form.get("guestEmail") || "").trim().toLowerCase(),
    };
    const input = { ...(discountCode && { discountCode }), cartPublicId: data.cart.id!, cartRevision: data.cart.revision, policyRevision: data.policy.revision, termsVersion: data.policy.termsVersion, billing: billingInput, ...(shipping ? { shipping: sameAddress ? billing.address : readAddressFields(form, "shipping") } : {}), fulfillmentSelections: selections };
    const signature = JSON.stringify(input);
    if (quoteIntent.current?.signature !== signature) quoteIntent.current = { signature, key: crypto.randomUUID() };
    lock.current = true; setBusy(true); setError("");
    setBillingSaveError(false);
    try {
      const result = await storefrontMutate(`${apiPrefix}/quotes`, "POST", { ...input, idempotencyKey: quoteIntent.current!.key }, quoteSchema);
      if (data.account && form.get("saveBilling") === "on") {
        try {
          const saved = await storefrontMutate("/me/billing", "PUT", { billing }, savedBillingSchema);
          await cacheShopEntries(store, [{ endpointName: "billing", arg: undefined, value: saved }]);
          announceShopPreference("Billing");
        } catch { setBillingSaveError(true); }
      }
      setQuote(result);
      setNow(Date.now());
      setAccepted(false);
      orderIntent.current = null;
    }
    catch (reason) {
      if (reason instanceof StorefrontError && reason.code === "QUOTE_EXPIRED_OR_CHANGED") quoteIntent.current = null;
      if (reason instanceof StorefrontError && ["CART_CHANGED", "CATALOG_CHANGED", "POLICY_CHANGED", "DELIVERY_CHANGED", "PERSONALIZATION_CHANGED"].includes(reason.code)) {
        if (["CATALOG_CHANGED", "PERSONALIZATION_CHANGED"].includes(reason.code))
          store.dispatch(shopApi.util.invalidateTags(["Catalog"]));
        resource.reload();
      }
      setError(errorText(reason));
    }
    finally { lock.current = false; setBusy(false); }
  }
  async function place() {
    if (!quote || !accepted || !termsReady || !remaining && !uncertain || lock.current) return;
    if (!orderIntent.current) orderIntent.current = { quoteId: quote.id, key: crypto.randomUUID() };
    lock.current = true; setBusy(true); setError("");
    try {
      const result = await storefrontMutate(`${apiPrefix}/orders/place`, "POST", {
        quotePublicId: orderIntent.current.quoteId,
        idempotencyKey: orderIntent.current.key,
        acceptedTermsVersion: termsVersion,
        policyTermsVersion: quote.termsVersion,
      }, placedOrderSchema);
      if (guest && data?.guestLines) removePurchasedGuestLines(data.guestLines);
      cartChanged();
      if (!guest) store.dispatch(shopApi.util.invalidateTags(["Orders"]));
      router.replace(`${guest ? "/checkout/ordine" : "/account/ordini"}/${result.order.id}`);
    } catch (reason) {
      const blockedBeforeOrder = reason instanceof StorefrontError &&
        (reason.code === "ORDER_NUMBER_UNAVAILABLE" || reason.code === "REVENUE_MAPPING_REQUIRED");
      setUncertain(previous => previous || !blockedBeforeOrder &&
        (!(reason instanceof StorefrontError) || reason.status === 0 || reason.status >= 500));
      setError(errorText(reason));
    } finally { lock.current = false; setBusy(false); }
  }
  return <main id="shop-content" className={common.page}><ShopPageHeader title="Dai forma alle tue scelte" />
    <div className={styles.checkoutInformation}>
      <ShopPurchaseInformation />
      {shippingCountries.length > 0 && <p><strong>Destinazioni di spedizione</strong> {shippingCountries.map(code => countryNames.of(code) ?? code).join(", ")}.</p>}
      {!!paymentMethods?.length && <p><strong>Metodi di pagamento</strong> {paymentMethods.join(" · ")}. Il pagamento avviene su Stripe Checkout.</p>}
    </div>
    {guest && guestCart.length > 0 && !quote && (
      <aside className={styles.checkoutAccount} aria-label="Vantaggi dell’account">
        <div>
          <h2>Vuoi creare un account?</h2>
          <p>Segui le spedizioni dal profilo, salva i tuoi progetti e accumula punti. Puoi anche continuare qui come ospite.</p>
        </div>
        <Link href="/account/register?next=%2Fcheckout" className={styles.secondary} prefetch={false}>Registrati <ArrowRight size={16} /></Link>
      </aside>
    )}
    <ResourceFeedback busy={resource.busy} error={resource.error} reload={resource.reload} next="/checkout" />{data && <>{!cartReady ? <p className={styles.notice}>Controlla il carrello prima di continuare.<Link href="/carrello">Apri il carrello <ArrowRight size={15} /></Link></p> : data.link?.checkoutReady === false ? <p className={styles.notice}>{data.link.message}<Link href="/account">Vai al tuo profilo <ArrowRight size={15} /></Link></p> : <>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {billingSaveError && <p className={styles.notice} role="status">I dati di fatturazione non sono stati salvati nel profilo. Puoi continuare con l’ordine.</p>}
      <form method="post" onSubmit={prepare} hidden={!!quote} className={styles.checkoutForm}>
        <fieldset disabled={busy || !!quote}>
          <legend>Fatturazione</legend>
          {data.billingUnavailable && <p className={styles.notice}>I dati di fatturazione salvati sono temporaneamente indisponibili. Puoi compilare i campi qui.</p>}
          {guest && <><div className={styles.fieldGrid}>
            <label>Email per conferme e aggiornamenti
              <input name="guestEmail" type="email" autoComplete="email" required maxLength={254} />
            </label>
            <label>Acquisto come
              <select value={guestKind} onChange={event => setGuestKind(event.target.value === "company" ? "company" : "individual")}>
                <option value="individual">Privato</option>
                <option value="company">Azienda</option>
              </select>
            </label>
          </div></>}
          <p className={styles.help}>Come usiamo i tuoi dati è spiegato nell’<Link href={shopLegalPath("privacy-shop")} target="_blank" rel="noreferrer" prefetch={false}>informativa privacy dello shop</Link>.</p>
          <BillingFields account={account} guest={guest} billing={data.billing} countries={data.policy.countries}
            country={billingCountry} onCountry={setBillingCountry}
            requireTaxCode={account.kind === "individual" && data.policy.requireIndividualTaxCode}
            requireVat={data.policy.requireCompanyVat} />
          {!guest && <label className={styles.check}><input name="saveBilling" type="checkbox" />Salva i dati di fatturazione nel profilo</label>}
        </fieldset>
      <fieldset disabled={busy || !!quote}><legend>Consegna e servizi</legend>
        {hasPhysical && <div className={styles.deliveryOptions}>
          <h3>Per i tuoi oggetti</h3>
          {physicalOptions.map(option => {
            const threshold = option.mode === "shipping" && option.totals.grossMinor > 0 ? option.freeShippingFromMinor : undefined;
            const reachesThreshold = threshold !== undefined && purchaseGrossMinor >= threshold;
            const countPreviousOrders = threshold !== undefined && !guest && option.freeShippingIncludesPastPurchases;
            let cost = money(option.totals.grossMinor);
            if (reachesThreshold) cost = discountCode ? "Nel riepilogo" : "Gratis";
            else if (countPreviousOrders) cost = "Nel riepilogo";
            else if (option.mode === "shipping" && option.totals.grossMinor === 0) cost = "Gratis";
            return <label key={option.publicId} data-selected={physical === option.publicId}>
              <input type="radio" name="physical-option" required value={option.publicId} checked={physical === option.publicId} onChange={() => setPhysical(option.publicId)} />
              <span>
                <strong>{option.label}</strong>
                {option.details && <small>{option.details}</small>}
                {threshold !== undefined && <small>
                  Gratis da {money(threshold)} di acquisto dopo gli sconti
                  {countPreviousOrders && ". Si sommano anche gli ordini pagati del tuo account, al netto dei rimborsi."}
                </small>}
              </span>
              <span>{cost}</span>
            </label>;
          })}
          {!physicalOptions.length && <p className={styles.notice}>Non ci sono modalità compatibili con tutti gli oggetti del carrello.</p>}
        </div>}
        {hasService && <div className={styles.deliveryOptions}><h3>Per i tuoi servizi</h3>{serviceOptions.map(option => <label key={option.publicId} data-selected={service === option.publicId}><input type="radio" name="service-option" required value={option.publicId} checked={service === option.publicId} onChange={() => setService(option.publicId)} /><span><strong>{option.label}</strong><small>{option.details}</small></span><span>{money(option.totals.grossMinor)}</span></label>)}{!serviceOptions.length && <p className={styles.notice}>Non ci sono modalità compatibili con i servizi scelti.</p>}</div>}
        {shipping && <><label className={styles.check}><input type="checkbox" checked={sameAddress} onChange={event => setSameAddress(event.target.checked)} />Usa l’indirizzo di fatturazione per la spedizione.</label>{!sameAddress && <AddressFields prefix="shipping" name={account.name} countries={data.policy.countries.filter(code => (selection?.countries || []).includes(code))} country={shippingCountry} onCountry={setShippingCountry} />}</>}
      </fieldset>
      <fieldset disabled={busy || !!quote}><legend>Sconto</legend><div className={styles.fieldGrid}><label>Codice sconto, facoltativo<input name="discountCode" maxLength={32} pattern={"[A-Za-z0-9][A-Za-z0-9_\\x2D]{2,31}"} autoComplete="off" value={discountInput} onChange={event => setDiscountInput(event.target.value)} /></label></div></fieldset>
      <button className={styles.primary} type="submit" disabled={busy || resource.refreshing || hasPhysical && !physicalOptions.length || hasService && !serviceOptions.length}>{busy ? "Preparazione…" : "Prepara il riepilogo"}<ArrowRight size={17} /></button></form>
      {quote && <section className={styles.quote} aria-label="Riepilogo definitivo">
        <div className={common.panelHeading}><h2>Le tue scelte, confermate<span>.</span></h2><span className={styles.help}>{remaining ? `Valido per ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` : "Riepilogo scaduto"}</span></div>
        <div className={styles.quoteLines}>{quote.lines.map(line =>
        <div key={line.lineId}>
          <div className={styles.quoteLineDescription}>
            {line.personalization?.details && <div className={styles.quoteLineArtwork}><CartProductArtwork personalization={line.personalization} /></div>}
            <div>
              {line.title}
              <small>{line.quantity} × {money(line.price.unitMinor)} · {line.price.taxMode === "inclusive" ? "IVA inclusa" : "IVA esclusa"}</small>
              <BundleContents components={line.components} quantity={line.quantity} />
              {line.personalization && <PersonalizationText value={line.personalization} showBundle={!line.components} />}
              {quote.billing.kind === "individual" && line.personalization &&
                (line.personalization.hasLogo || (line.personalization.details && isLinkerOfferKind(line.personalization.details.kind) &&
                  (("back" in line.personalization.details && line.personalization.details.back?.text) ||
                    (line.personalization.inscription && line.personalization.inscription !== "e-linker.")))) &&
                <small>Recesso escluso per questa personalizzazione. La garanzia legale resta valida.</small>}
            </div>
          </div>
          <strong>{money(line.totals.grossMinor)}</strong>
        </div>
      )}</div>
        <dl className={styles.totals}>
          <div><dt>Imponibile</dt><dd>{money(quote.totals.netMinor)}</dd></div>
          <div><dt>IVA</dt><dd>{money(quote.totals.taxMinor)}</dd></div>{quote.discount && <div><dt>Sconto incluso · {quote.discount.code} ({quote.discount.percent}%)</dt><dd>−{money(quote.discount.amountMinor)}</dd></div>}{quote.fulfillmentSelections.some(option => option.mode === "shipping" && option.price.unitMinor === 0) && <div><dt>Spedizione</dt><dd>Gratuita</dd></div>}<div><dt>Totale da pagare</dt><dd>{money(quote.totals.grossMinor)}</dd></div>
        </dl>
        <OrderAddresses billing={quote.billing} shipping={quote.shipping} />
        {quote.fulfillmentSelections.map(option => <p className={styles.notice} key={option.optionPublicId}><strong>{option.label}</strong><br />{option.details}</p>)}
        {termsReady ? <label className={styles.check}>
          <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} disabled={busy || uncertain} />
          <span>Accetto le <Link href={termsPath} target="_blank" rel="noreferrer" prefetch={false}>condizioni di vendita</Link> ({termsVersion}).</span>
        </label> : <p className={styles.notice}>La conferma sarà disponibile quando le condizioni di vendita saranno pubblicate.</p>}
        {uncertain && <p className={styles.notice}>L’esito della conferma non è ancora noto. Ripeti lo stesso tentativo{!guest && <> oppure <Link href="/account/ordini">controlla i tuoi ordini</Link></>} prima di iniziare un altro acquisto.</p>}
        <button type="button" className={styles.primary} disabled={busy || !accepted || !termsReady || !remaining && !uncertain} onClick={() => void place()}>{busy ? "Conferma…" : uncertain ? "Verifica la conferma" : "Ordina con obbligo di pagare"}<ArrowRight size={17} /></button>
        <p className={styles.help}>Il pagamento si effettua nel passaggio successivo, su Stripe Checkout.</p>
        {!uncertain && <button className={styles.secondary} type="button" disabled={busy} onClick={() => { setQuote(null); setAccepted(false); quoteIntent.current = null; orderIntent.current = null; }}>Rivedi i dati</button>}
      </section>}
    </>}</>}</main>;
}
