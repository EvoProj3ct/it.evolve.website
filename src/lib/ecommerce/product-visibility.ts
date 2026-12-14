// Enable each product when its storefront and offers are ready.
export const E_DISK_VISIBLE = false;
export const E_LED_VISIBLE = false;

const shopProductIds = ["e-disk", "e-linker", "e-led"] as const;
export type ProductId = (typeof shopProductIds)[number];
export const visibleShopProducts = shopProductIds.filter(id => isStorefrontProductVisible({ configurator: id }));

export function isEDiskReference(value?: string) {
  return typeof value === "string" && /(?:^|[\s._\u2010-\u2015-])e[\s._\u2010-\u2015-]*disk(?:$|[\s._\u2010-\u2015-])/i.test(value);
}

export function isStorefrontProductVisible(product: { configurator?: string; slug?: string; code?: string; name?: string }) {
  const references = [product.configurator, product.slug, product.code, product.name];
  return (E_DISK_VISIBLE || !references.some(isEDiskReference))
    && (E_LED_VISIBLE || !references.some(value => typeof value === "string" && /(?:^|[\s._\u2010-\u2015-])e[\s._\u2010-\u2015-]*led(?:$|[\s._\u2010-\u2015-])/i.test(value)));
}
