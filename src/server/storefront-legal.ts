import "server-only";
import { shopLegalDocuments, shopLegalPath } from "@/lib/ecommerce/legal-documents";

function internalPath(value: string | undefined) {
  if (!value || !/^\/[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(value)) return "";
  return value;
}
export function storefrontLegal() {
  const salesPath = shopLegalPath("condizioni-vendita");
  const salesVersion = shopLegalDocuments["condizioni-vendita"].version;
  const configuredPath = internalPath(process.env.ECOMMERCE_CHECKOUT_TERMS_PATH);
  const configuredVersion = process.env.ECOMMERCE_CHECKOUT_TERMS_VERSION;
  // An existing, separately published text can stay active during the changeover.
  const checkout = configuredPath && configuredVersion && !configuredPath.startsWith("/shop/informazioni/")
    ? { path: configuredPath, version: configuredVersion }
    : { path: salesPath, version: salesVersion };
  return {
    termsVersion: shopLegalDocuments["condizioni-account"].version,
    privacyVersion: shopLegalDocuments["privacy-shop"].version,
    termsPath: shopLegalPath("condizioni-account"),
    privacyPath: shopLegalPath("privacy-shop"),
    checkoutTermsPath: checkout.path,
    checkoutTermsVersion: checkout.version,
  };
}
