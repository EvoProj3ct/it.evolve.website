import { redirect } from "next/navigation";
import { ProductNavigation } from "@/components/shop/ShopNavigation";
import { E_LED_VISIBLE } from "@/lib/ecommerce/product-visibility";

export default function ELedShopLayout({ children }: { children: React.ReactNode }) {
  if (!E_LED_VISIBLE) redirect("/shop/e-linker");
  return <><ProductNavigation product="e-led" />{children}</>;
}
