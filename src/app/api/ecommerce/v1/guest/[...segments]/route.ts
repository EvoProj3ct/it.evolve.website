import { commerceBoundary, CommerceServiceError } from "@/server/ecommerce-http";
import { handleCommerce, startGuestCheckout } from "@/server/storefront-commerce";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function guestRoute(request: Request, { params }: { params: Promise<{ segments: string[] }> }) {
  const [resource, id, action, ...extra] = (await params).segments;
  const call = (operation: Parameters<typeof handleCommerce>[1], target?: string) =>
    handleCommerce(request, operation, target, true);

  if (!extra.length) {
    if (!id) {
      if (resource === "session" && request.method === "POST") return startGuestCheckout(request);
      if (resource === "cart") return call("cart");
      if (resource === "checkout-options") return call("checkoutOptions");
      if (resource === "quotes") return call("quote");
    }
    if (resource === "cart" && id === "items" && !action) return call("saveCart");
    if (resource === "orders" && id) {
      if (id === "place" && !action) return call("placeOrder");
      if (!action) return call("order", id);
      if (action === "payment-session") return call("payment", id);
      if (action === "payment-status") return call(request.method === "POST" ? "verifyPayment" : "paymentStatus", id);
    }
    if (resource === "projects" && id) {
      if (!action) return call("reviewProject", id);
      if (action === "file") return call("projectFile", id);
    }
  }
  return commerceBoundary(async () => {
    throw new CommerceServiceError(404, "NOT_FOUND", "Operazione non disponibile.");
  });
}

export { guestRoute as GET, guestRoute as POST, guestRoute as PUT };
