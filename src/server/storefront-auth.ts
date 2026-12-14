import "server-only";
import mongoose from "mongoose";
import { createStorefrontAuth } from "@evolve/ecommerce-server/auth";
import { storefrontLegal } from "./storefront-legal";

// La factory non apre connessioni: env, DB e indici vengono verificati alla richiesta.
const { termsVersion, privacyVersion } = storefrontLegal();
export const storefrontAuth = createStorefrontAuth({
  mongoose,
  env: {
    ...process.env,
    ECOMMERCE_AUTH_TERMS_VERSION: termsVersion,
    ECOMMERCE_AUTH_PRIVACY_VERSION: privacyVersion,
  },
});
