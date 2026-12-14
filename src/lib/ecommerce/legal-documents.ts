export const shopLegalVersion = "2026-12-14";

export const shopLegalDocuments = {
  "condizioni-account": { title: "Condizioni dell’account", version: shopLegalVersion },
  "privacy-shop": { title: "Informativa privacy dello shop", version: shopLegalVersion },
  "condizioni-vendita": { title: "Condizioni di vendita e acquisto", version: shopLegalVersion },
} as const;

export type ShopLegalDocument = keyof typeof shopLegalDocuments;

export function shopLegalPath(document: ShopLegalDocument) {
  return `/shop/informazioni/${document}/${shopLegalDocuments[document].version}`;
}
