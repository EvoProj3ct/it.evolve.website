import type { PublicCatalogProduct } from "@evolve/ecommerce-server/catalog";
import { z } from "zod";
import { cartSchema, checkoutOptionsSchema, type Cart, type PersonalizationInput, type SaveCart } from "./contracts";
import { StorefrontError, storefrontGet, storefrontMutate } from "./browser";
import { addGuestLine, readGuestCart, removeGuestLine, type GuestCartLine } from "./guest-cart";
import { cacheShopEntries, shopApi, shopReads, type ShopStore } from "./shop-store";

const cartEvent = "evolve:storefront-cart";

export function subscribeCartChanges(callback: (cart?: Cart) => void) {
  const local = (event: Event) => callback((event as CustomEvent<Cart | undefined>).detail);
  window.addEventListener(cartEvent, local);
  const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(cartEvent);
  if (channel) channel.onmessage = () => callback();
  return () => {
    window.removeEventListener(cartEvent, local);
    channel?.close();
  };
}

export function cartChanged(cart?: Cart) {
  window.dispatchEvent(new CustomEvent(cartEvent, { detail: cart }));
  broadcastCartChange();
}

function broadcastCartChange() {
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(cartEvent);
    channel.postMessage("changed");
    channel.close();
  }
}

export function cacheAccountCart(store: ShopStore, cart: Cart) {
  return cacheShopEntries(store, [
    { endpointName: "cart", arg: undefined, value: cart },
    { endpointName: "cartCount", arg: undefined, value: { quantity: cart.items.reduce((sum, item) => sum + item.quantity, 0) } },
  ]);
}

export async function saveAccountCart(input: SaveCart, notify = true) {
  try {
    const cart = await storefrontMutate("/cart/items", "PUT", input, cartSchema);
    if (notify) cartChanged(cart);
    return cart;
  } catch (error) {
    if (error instanceof StorefrontError &&
        (error.status === 0 || error.status >= 500 || ["CART_CHANGED", "CATALOG_CHANGED", "PERSONALIZATION_CHANGED"].includes(error.code))) cartChanged();
    throw error;
  }
}

export async function addCatalogProduct(
  store: ShopStore,
  product: PublicCatalogProduct,
  personalization: PersonalizationInput | undefined,
  signal?: AbortSignal,
  quantity = 1,
  sourceProjectId?: string,
) {
  const line = { productPublicId: product.id, listingRevision: product.revision, quantity, personalization, sourceProjectId };
  let current: Cart;
  try {
    current = await shopReads.cart(store);
  } catch (error) {
    if (sourceProjectId || !(error instanceof StorefrontError) || error.code !== "LOGIN_REQUIRED") throw error;
    signal?.throwIfAborted();
    addGuestLine({
      productPublicId: product.id,
      listingRevision: product.revision,
      quantity,
      personalization,
      title: product.name,
      slug: product.slug,
      unitGrossCents: product.price.unitGrossCents,
    });
    return;
  }
  signal?.throwIfAborted();
  try {
    const saved = await addToAccountCart(current, line);
    void shopReads.checkoutOptions(store).catch(() => {});
    await cacheAccountCart(store, saved);
    broadcastCartChange();
    return saved;
  } catch (error) {
    if (error instanceof StorefrontError && ["CATALOG_CHANGED", "PERSONALIZATION_CHANGED", "PRODUCT_NOT_FOUND"].includes(error.code))
      store.dispatch(shopApi.util.invalidateTags(["Catalog"]));
    throw error;
  }
}

function addToAccountCart(current: Cart, line: SaveCart["items"][number]) {
  if (current.requiresReview || current.status === "expired" || current.status === "converted" ||
      current.items.some(item => item.state !== "available" || item.listingRevision === null)) {
    throw new StorefrontError("Controlla e conferma il carrello prima di aggiungere altri articoli.", 409, "CART_REVIEW_REQUIRED");
  }
  const found = !line.personalization && !line.sourceProjectId && current.items.find(item => item.productPublicId === line.productPublicId && !item.personalizationId);
  if (found && found.listingRevision !== line.listingRevision)
    throw new StorefrontError("La scheda è cambiata. Rivedi il prodotto e il carrello.", 409, "CATALOG_CHANGED");
  const items: SaveCart["items"] = current.items.map(item => ({
    productPublicId: item.productPublicId,
    listingRevision: item.listingRevision!,
    quantity: item.quantity + (item === found ? line.quantity : 0),
    personalizationId: item.personalizationId,
  }));
  if (!found) items.push(line);
  return saveAccountCart({ cartPublicId: current.id, expectedRevision: current.revision, items }, false);
}

export async function importGuestCart(cart: Cart, signal: AbortSignal) {
  let current = cart;
  let imported = false;
  try {
    for (const line of readGuestCart()) {
      signal.throwIfAborted();
      const { id, productPublicId, listingRevision, quantity, personalization, expiresAt } = line;
      if (expiresAt > Date.now()) {
        current = await saveAccountCart({
          cartPublicId: current.id,
          expectedRevision: current.revision,
          items: [{ productPublicId, listingRevision, quantity, personalization }],
          guestImportId: id,
        }, false);
        removeGuestLine(id);
        imported = true;
      } else {
        removeGuestLine(id);
      }
    }
    return { cart: current, importError: null };
  } catch (importError) {
    signal.throwIfAborted();
    return { cart: current, importError };
  } finally {
    if (imported) cartChanged(signal.aborted ? undefined : current);
  }
}

export async function prepareGuestCheckout(lines: readonly GuestCartLine[], signal: AbortSignal) {
  await storefrontMutate("/guest/session", "POST", {}, z.object({}).strict());
  const [cart, policy] = await Promise.all([
    storefrontGet("/guest/cart", cartSchema, signal),
    storefrontGet("/guest/checkout-options", checkoutOptionsSchema, signal),
  ]);
  const items = lines.map(({ productPublicId, listingRevision, quantity, personalization }) =>
    ({ productPublicId, listingRevision, quantity, personalization }));
  signal.throwIfAborted();
  if (!items.length && !cart.items.length) return { cart, policy };
  const updated = await storefrontMutate("/guest/cart/items", "PUT",
    { cartPublicId: cart.id, expectedRevision: cart.revision, items }, cartSchema);
  return { cart: updated, policy };
}
