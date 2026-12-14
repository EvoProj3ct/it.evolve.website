import type { Metadata } from "next";
import { cookies } from "next/headers";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
import { ShopCheckout } from "@/components/shop/ShopCheckout";
import { storefrontLegal } from "@/server/storefront-legal";
export default async function CheckoutPage() {
  const guest = !(await cookies()).get("__Host-storefront_session")?.value;
  const { checkoutTermsPath, checkoutTermsVersion } = storefrontLegal();
  return <ShopCheckout key={guest ? "guest" : "account"} guest={guest} termsPath={checkoutTermsPath} termsVersion={checkoutTermsVersion} />;
}

