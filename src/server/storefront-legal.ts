import "server-only";
import { shopLegalDocuments, shopLegalPath } from "@/lib/ecommerce/legal-documents";

export function storefrontLegal() {
  return {
    termsVersion: shopLegalDocuments["condizioni-account"].version,
    privacyVersion: shopLegalDocuments["privacy-shop"].version,
    termsPath: shopLegalPath("condizioni-account"),
    privacyPath: shopLegalPath("privacy-shop"),
    checkoutTermsPath: shopLegalPath("condizioni-vendita"),
    checkoutTermsVersion: shopLegalDocuments["condizioni-vendita"].version,
  };
}
