import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopOrderDetail } from "@/components/shop/ShopOrders";

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function GuestOrderPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pagamento?: string | string[] }>;
}) {
  const [{ id }, { pagamento }] = await Promise.all([params, searchParams]);
  if (!/^[A-Za-z0-9_-]{16,80}$/.test(id)) notFound();
  const paymentReturn = pagamento === "ritorno" ? "success" : pagamento === "interrotto" ? "cancelled" : undefined;
  return <ShopOrderDetail key={id} id={id} paymentReturn={paymentReturn} guest />;
}
