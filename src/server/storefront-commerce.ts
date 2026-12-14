import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";
import { z } from "zod";
import { cartCountSchema, cartSchema, checkoutOptionsSchema, guestCartChangesSchema, orderGroupSchema, orderSchema, ordersSchema, paymentSchema, placeOrderSchema, placedOrderSchema, publicIdSchema, quoteInputSchema, quoteSchema, saveCartSchema, startPaymentSchema } from "@/lib/ecommerce/contracts";
import { storefrontAuth } from "./storefront-auth";
import { projectAssetSchema, projectSchema, projectsSchema, reviewProjectSchema, saveIdeaSchema, savedIdeaSchema, savedIdeasSchema } from "@/lib/ecommerce/contracts";
import { storefrontLegal } from "./storefront-legal";
import { shopLegalDocuments } from "@/lib/ecommerce/legal-documents";
import { salesTermsText } from "@/lib/ecommerce/sales-terms";
import { commerceBoundary, commerceJson, CommerceServiceError, limitedJson, parseInput, query } from "./ecommerce-http";

const empty = z.object({}).strict();
const cursor = z.object({ cursor: publicIdSchema.optional(), group: orderGroupSchema.optional() }).strict();
const projectFile = z.union([
  z.object({ url: z.url().refine(value => {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".r2.cloudflarestorage.com") && !url.username && !url.password;
  }) }).strict(),
  z.object({ logo: z.string().max(65536).regex(/^[A-Za-z0-9+/]+={0,2}$/) }).strict(),
]);
const operations = {
  cart: { method: "GET", path: () => "/cart", input: empty, output: cartSchema },
  cartCount: { method: "GET", path: () => "/cart/count", input: empty, output: cartCountSchema },
  saveCart: { method: "PUT", path: () => "/cart/items", input: saveCartSchema, output: cartSchema },
  checkoutOptions: { method: "GET", path: () => "/checkout-options", input: empty, output: checkoutOptionsSchema },
  quote: { method: "POST", path: () => "/quotes", input: quoteInputSchema, output: quoteSchema },
  readQuote: { method: "GET", path: (id?: string) => `/quotes/${id}`, input: empty, output: quoteSchema },
  placeOrder: { method: "POST", path: () => "/orders/place", input: placeOrderSchema, output: placedOrderSchema },
  orders: { method: "GET", path: () => "/orders", input: cursor, output: ordersSchema },
  order: { method: "GET", path: (id?: string) => `/orders/${id}`, input: empty, output: orderSchema },
  projects: { method: "GET", path: () => "/projects", input: z.object({ cursor: publicIdSchema.optional() }).strict(), output: projectsSchema },
  ideas: { method: "GET", path: () => "/projects/ideas", input: z.object({ cursor: publicIdSchema.optional() }).strict(), output: savedIdeasSchema },
  saveIdea: { method: "POST", path: () => "/projects/ideas/save", input: saveIdeaSchema, output: savedIdeaSchema },
  reviewProject: { method: "POST", path: (id?: string) => `/projects/${id}`, input: reviewProjectSchema, output: projectSchema },
  projectFile: { method: "GET", path: (id?: string) => `/projects/${id}/file`, input: z.object({ asset: projectAssetSchema }).strict(), output: projectFile },
  payment: { method: "POST", path: (id?: string) => `/orders/${id}/payment-session`, input: startPaymentSchema, output: paymentSchema },
  paymentStatus: { method: "GET", path: (id?: string) => `/orders/${id}/payment-status`, input: empty, output: paymentSchema },
  verifyPayment: { method: "POST", path: (id?: string) => `/orders/${id}/payment-verify`, input: empty, output: paymentSchema },
} as const;
type Operation = keyof typeof operations;
const guestOperations: readonly Operation[] = [
  "cart", "saveCart", "checkoutOptions", "quote", "placeOrder", "order", "payment",
  "paymentStatus", "verifyPayment", "reviewProject", "projectFile",
];

export function startGuestCheckout(request: Request) {
  return commerceBoundary(async () => {
    query(request);
    parseInput(empty, await limitedJson(request, 128));
    const { cookie } = await storefrontAuth.prepareGuestCommerce(request, true);
    const response = commerceJson({});
    if (cookie) response.headers.append("Set-Cookie", cookie);
    return response;
  });
}

const errors: Record<string, { status: number; message: string }> = {};
function allow(status: number, message: string, codes: string[]) { for (const code of codes) errors[code] = { status, message }; }
allow(400, "Controlla i dati e le modalità selezionate.", ["INVALID_INPUT", "INVALID_COUNTRY", "INVALID_EMAIL", "INVALID_DELIVERY", "BILLING_INVALID", "SHIPPING_INVALID", "DELIVERY_INCOMPATIBLE", "CART_LIMIT", "AMOUNT_LIMIT", "INVALID_CURSOR"]);
allow(400, "Controlla le scelte della personalizzazione e usa un logo semplice.", ["PERSONALIZATION_INVALID"]);
allow(400, "Inserisci il link di un video YouTube o di un brano Spotify.", ["TRACK_LINK_INVALID"]);
allow(400, "Il codice sconto non è disponibile per questo carrello.", ["DISCOUNT_INVALID"]);
allow(400, "L’importo non è supportato dal pagamento online.", ["PAYMENT_AMOUNT_INVALID", "ORDER_AMOUNT_INVALID"]);
allow(413, "La richiesta è troppo grande.", ["BODY_TOO_LARGE"]);
allow(401, "Accedi nuovamente per continuare.", ["CUSTOMER_AUTH_REQUIRED", "SESSION_INVALID"]);
allow(409, "Il carrello è cambiato. Rileggi e conferma le tue scelte.", ["CART_CHANGED", "CATALOG_CHANGED"]);
allow(409, "La personalizzazione non è più disponibile. Controlla il carrello.", ["PERSONALIZATION_CHANGED"]);
allow(409, "Le condizioni di consegna sono cambiate. Aggiorna il riepilogo.", ["POLICY_CHANGED", "DELIVERY_CHANGED"]);
allow(409, "Le condizioni di acquisto sono cambiate. Aggiorna il riepilogo.", ["TERMS_CHANGED"]);
allow(409, "Il riepilogo è scaduto o è cambiato. Preparane uno nuovo.", ["QUOTE_EXPIRED_OR_CHANGED"]);
allow(409, "Questa operazione richiede una verifica. Aggiorna i dati prima di continuare.", ["BILLING_REVIEW_REQUIRED", "CUSTOMER_REVIEW_REQUIRED", "ORDER_CHANGED", "ORDER_ALREADY_CREATED", "IDEMPOTENCY_CONFLICT", "REQUEST_REPLAY", "ORDER_NOT_PAYABLE", "PAYMENT_BUSY", "PAYMENT_REVIEW_REQUIRED"]);
allow(409, "Il profilo commerciale è cambiato. Aggiorna il checkout e prepara un nuovo riepilogo.", ["CUSTOMER_LINK_CHANGED"]);
allow(404, "La risorsa richiesta non è disponibile.", ["CART_NOT_FOUND", "QUOTE_NOT_FOUND", "ORDER_NOT_FOUND", "PRODUCT_NOT_FOUND"]);
allow(404, "Il progetto o il file non è disponibile.", ["PROJECT_NOT_FOUND", "PROJECT_FILE_NOT_FOUND"]);
allow(409, "Il progetto è cambiato. Aggiorna i dati.", ["PROJECT_CHANGED"]);
allow(409, "Hai utilizzato entrambe le richieste di correzione.", ["PROJECT_REVISION_LIMIT"]);
allow(429, "Troppe richieste. Attendi prima di riprovare.", ["AUTH_RATE_LIMITED", "RATE_LIMITED"]);
allow(503, "Il negozio non ha ancora attivato i riepiloghi d’acquisto.", ["CHECKOUT_DISABLED"]);
allow(503, "Le modalità di consegna non sono ancora configurate.", ["CHECKOUT_INCOMPLETE"]);
allow(503, "La numerazione degli ordini è temporaneamente indisponibile.", ["ORDER_NUMBER_UNAVAILABLE"]);
allow(503, "Il negozio deve completare la configurazione per gli ordini con categorie di ricavo diverse.", ["REVENUE_MAPPING_REQUIRED"]);
allow(503, "Il servizio non è disponibile in questo momento. Riprova più tardi.", ["PAYMENTS_DISABLED", "PAYMENTS_NOT_CONFIGURED", "PAYMENT_UNAVAILABLE"]);
const upstreamError = z.object({ error: z.object({ code: z.string().max(100), message: z.string().max(2000), requestId: z.string().max(100) }).strict() }).strict();

function connection() {
  const origin = process.env.ECOMMERCE_ATLAS_ORIGIN;
  try {
    const url = new URL(origin || "");
    if (!origin || url.protocol !== "https:" || url.origin !== origin || url.username || url.password || process.env.ECOMMERCE_INTERNAL_AUDIENCE !== origin) throw new Error();
    const bypass = process.env.ECOMMERCE_ATLAS_PROTECTION_BYPASS;
    if (bypass && (bypass !== bypass.trim() || bypass.length > 2048 || /[\r\n]/.test(bypass))) throw new Error();
    return { origin, bypass };
  } catch { throw new CommerceServiceError(503, "SERVICE_NOT_CONFIGURED", "Il servizio non è ancora disponibile."); }
}

async function measureCommercePhase<T>(
  operation: Operation,
  phase: "customer_session" | "oidc" | "atlas_request",
  work: () => Promise<T>,
): Promise<T> {
  const startedAt = performance.now();
  let response: Response | undefined;
  try {
    const result = await work();
    if (result instanceof Response) response = result;
    return result;
  } finally {
    const durationMs = Math.round(performance.now() - startedAt);
    if (durationMs >= 1000) {
      const requestId = response?.headers.get("x-request-id");
      console.info("storefront.ecommerce.request.slow", {
        operation, phase, durationMs,
        atlasStatus: response?.status,
        atlasRequestId: requestId && /^[a-f0-9-]{36}$/i.test(requestId) ? requestId : undefined,
      });
    }
  }
}

// Chiuso a operazioni nominate. Nessun URL, principal o header Atlas proviene dal browser.
export async function handleCommerce(request: Request, operation: Operation, rawId?: string, guest = false): Promise<Response> {
  return commerceBoundary(async () => {
    if (guest && !guestOperations.includes(operation))
      throw new CommerceServiceError(404, "NOT_FOUND", "Operazione non disponibile.");
    const specification: { method: "GET" | "PUT" | "POST"; path: (id?: string) => string; input: z.ZodType; output: z.ZodType } = operations[operation];
    if (request.method !== specification.method) throw new CommerceServiceError(405, "METHOD_NOT_ALLOWED", "Metodo non consentito.");
    const id = ["readQuote", "order", "payment", "paymentStatus", "verifyPayment", "reviewProject", "projectFile"].includes(operation) ? parseInput(publicIdSchema, rawId) : undefined;
    const parameters = query(request, operation === "orders" ? ["cursor", "group"] : operation === "projects" || operation === "ideas" ? ["cursor"] : operation === "projectFile" ? ["asset"] : []);
    const guestCartWrite = guest && operation === "saveCart";
    const body = specification.method === "GET" ? parameters
      : await limitedJson(request, guestCartWrite ? 3 * 1024 * 1024 : 32768);
    const parsed = (guestCartWrite ? guestCartChangesSchema : specification.input).safeParse(body);
    if (!parsed.success) throw new CommerceServiceError(400, "INVALID_INPUT", "Controlla i dati della richiesta.");
    const input = parsed.data as Record<string, unknown>;
    if (operation === "placeOrder") {
      const legal = storefrontLegal();
      if (!legal.checkoutTermsPath || !legal.checkoutTermsVersion)
        throw new CommerceServiceError(503, "LEGAL_NOT_CONFIGURED", "Le condizioni di acquisto non sono ancora disponibili.");
      if (input.acceptedTermsVersion !== legal.checkoutTermsVersion)
        throw new CommerceServiceError(409, "TERMS_CHANGED", "Le condizioni di vendita sono cambiate. Ricarica il checkout per leggerle.");
      input.salesTerms = {
        version: legal.checkoutTermsVersion,
        text: salesTermsText(shopLegalDocuments["condizioni-vendita"].title),
      };
      input.acceptedTermsVersion = input.policyTermsVersion ?? input.acceptedTermsVersion;
      delete input.policyTermsVersion;
    }
    if (guest && operation === "projectFile" && input.asset !== "preview")
      throw new CommerceServiceError(404, "PROJECT_FILE_NOT_FOUND", "Il file non è disponibile.");
    const { origin, bypass } = connection();
    const path = `/api/ecommerce/internal${specification.path(id)}`;
    const prepared = await measureCommercePhase(operation, "customer_session", async () => {
      if (guest) {
        const { token } = await storefrontAuth.prepareGuestCommerce(request);
        return { payload: input, identityHeaders: { "X-Commerce-Guest": token } as Record<string, string> };
      }
      const account = await storefrontAuth.prepareCommerceRequest(request, path, input);
      return { payload: account.payload, identityHeaders: { "X-Commerce-Assertion": account.assertion } as Record<string, string> };
    });
    let token: string;
    try { token = await measureCommercePhase(operation, "oidc", () => getVercelOidcToken({ audience: origin })); if (!token) throw new Error(); }
    catch { throw new CommerceServiceError(503, "SERVICE_IDENTITY_UNAVAILABLE", "Il collegamento al servizio non è disponibile."); }
    let response: Response;
    try {
      response = await measureCommercePhase(operation, "atlas_request", () =>
        fetch(new URL(path, origin), { method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(guestCartWrite ? 40000 : operation === "payment" || operation === "verifyPayment" ? 25000 : 15000), headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json", ...prepared.identityHeaders, ...(bypass ? { "x-vercel-protection-bypass": bypass } : {}) }, body: JSON.stringify(prepared.payload) }));
    } catch (error) {
      if (operation === "verifyPayment") console.warn("storefront.ecommerce.payment_verification_unavailable", {
        errorName: error instanceof Error ? error.name : undefined,
      });
      throw new CommerceServiceError(503, "ATLAS_UNAVAILABLE", "Collegamento interrotto. L’esito dell’operazione potrebbe non essere ancora noto: aggiorna i dati prima di riprovare.");
    }
    const upstreamId = response.headers.get("x-request-id");
    const atlasRequestId = upstreamId && /^[a-f0-9-]{36}$/i.test(upstreamId) ? upstreamId : undefined;
    let value = await limitedJson(response, 1048576).catch(error => {
      if (operation === "verifyPayment") console.warn("storefront.ecommerce.payment_verification_invalid_response", {
        atlasStatus: response.status,
        atlasRequestId,
      });
      throw error;
    });
    if (!response.ok) {
      const parsedError = upstreamError.safeParse(value);
      const code = parsedError.success ? parsedError.data.error.code : "ATLAS_UNAVAILABLE";
      if (response.status >= 500 || operation === "verifyPayment") {
        console.warn("storefront.ecommerce.atlas_rejected", {
          operation,
          atlasStatus: response.status,
          atlasCode: /^[A-Z0-9_]+$/.test(code) ? code : undefined,
          atlasRequestId,
        });
      }
      const allowed = errors[code];
      if (!allowed || allowed.status !== response.status) {
        const message = operation === "placeOrder" && atlasRequestId
          ? `Non è stato possibile confermare l’ordine. Riferimento ${atlasRequestId}.`
          : "Il servizio non è disponibile in questo momento.";
        throw new CommerceServiceError(response.status >= 500 ? 503 : 502, "ATLAS_SERVICE_REJECTED", message);
      }
      const error = new CommerceServiceError(allowed.status, code, allowed.message) as CommerceServiceError & { retryAfter?: number };
      const retry = response.headers.get("retry-after");
      if (response.status === 429 && retry && /^\d{1,5}$/.test(retry)) error.retryAfter = Math.min(86400, Number(retry));
      throw error;
    }
    if (operation === "checkoutOptions" && value && typeof value === "object" && !Array.isArray(value)) {
      const methods = response.headers.get("x-commerce-payment-methods");
      if (methods) value = { ...value, paymentMethods: methods.split(",") };
    }
    const checked = specification.output.safeParse(value);
    if (!checked.success) throw new CommerceServiceError(502, "ATLAS_RESPONSE_INVALID", "Il servizio ha restituito dati non validi.");
    const result = checked.data as unknown as Record<string, unknown>;
    if (operation === "projectFile") {
      const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
      if (input.asset === "logo" && typeof result.logo === "string") return new Response(
        Uint8Array.from(Buffer.from(result.logo, "base64")), { headers: {
          ...headers, "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="logo.png"',
          "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
        } },
      );
      if (input.asset !== "logo" && typeof result.url === "string")
        return new Response(null, { status: 303, headers: { ...headers, Location: result.url } });
      throw new CommerceServiceError(502, "ATLAS_RESPONSE_INVALID", "Il file ricevuto non è valido.");
    }
    const mismatch = (operation === "readQuote" || operation === "order" || operation === "reviewProject") && result.id !== id
      || (operation === "payment" || operation === "paymentStatus" || operation === "verifyPayment") && result.orderPublicId !== id
      || operation === "verifyPayment" && result.checkoutUrl !== null
      || operation === "saveCart" && !input.guestImportId && input.cartPublicId !== null && result.id !== input.cartPublicId
      || operation === "quote" && (result.cartPublicId !== input.cartPublicId || result.cartRevision !== input.cartRevision || result.policyRevision !== input.policyRevision || result.termsVersion !== input.termsVersion
        || (result.discount as { code: string } | undefined)?.code !== (input.discountCode as string | undefined)?.toUpperCase());
    if (mismatch) throw new CommerceServiceError(502, "ATLAS_RESPONSE_INVALID", "Il servizio ha restituito dati non coerenti.");
    return commerceJson(checked.data);
  });
}
