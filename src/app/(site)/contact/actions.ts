"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import { shopSeller } from "@/lib/ecommerce/sales-terms";

const schema = z.object({
  name: z.string().trim().min(2, "Inserisci il tuo nome.").max(100, "Il nome è troppo lungo."),
  company: z.string().trim().max(120, "Il nome dell’azienda è troppo lungo."),
  email: z.string().trim().max(254, "Inserisci un indirizzo email valido.").email("Inserisci un indirizzo email valido."),
  message: z.string().trim().min(6, "Aggiungi qualche parola al messaggio.").max(4000, "Il messaggio può contenere fino a 4.000 caratteri."),
});

type ContactState = {
  attempt: number;
  status?: "success" | "error";
  message?: string;
  values?: z.input<typeof schema>;
};

const attempts = new Map<string, number>();
const windowMs = 10 * 60 * 1000;
let windowExpires = 0;

function allowSubmission(ip: string) {
  const now = Date.now();
  if (now >= windowExpires) {
    attempts.clear();
    windowExpires = now + windowMs;
  }
  const count = attempts.get(ip) ?? 0;
  if (count >= 5 || (!count && attempts.size >= 300)) return false;
  attempts.set(ip, count + 1);
  return true;
}

export async function sendContactMessage(previous: ContactState, form: FormData): Promise<ContactState> {
  function field(name: string) {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  }

  const attempt = previous.attempt + 1;
  const input = { name: field("name"), company: field("company"), email: field("email"), message: field("message") };
  function fail(message: string): ContactState {
    const { name, company, email, message: draft } = input;
    return {
      attempt,
      status: "error",
      message,
      values: { name: name.slice(0, 100), company: company.slice(0, 120), email: email.slice(0, 254), message: draft.slice(0, 4000) },
    };
  }

  if (field("website")) return fail("Invio non riuscito. Riprova o scrivici via email.");
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Controlla i dati del modulo.");

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.SENDING_EMAIL_FROM?.trim();
  if (!apiKey || !from) return fail("Il modulo è temporaneamente indisponibile. Puoi scriverci via email.");

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-vercel-forwarded-for")?.split(",", 1)[0].trim() || "local";
  if (!allowSubmission(ip)) return fail("Hai inviato troppe richieste. Riprova tra qualche minuto o scrivici via email.");

  const { name, company, email, message } = parsed.data;
  const text = [`Nome: ${name}`, `Email: ${email}`];
  if (company) text.push(`Azienda: ${company}`);
  text.push("", message);

  try {
    const result = await new Resend(apiKey).emails.send({
      from,
      to: shopSeller.email,
      replyTo: email,
      subject: "Nuovo messaggio dal sito Evolve",
      text: text.join("\n"),
    });
    if (result.error || !result.data?.id) {
      console.error("contact-email-failure", result.error?.name);
      return fail("Non siamo riusciti a inviare il messaggio. Riprova o scrivici via email.");
    }
    return { attempt, status: "success", message: "Messaggio inviato. Ti risponderemo all’indirizzo che hai indicato." };
  } catch {
    console.error("contact-email-failure");
    return fail("Non siamo riusciti a inviare il messaggio. Riprova o scrivici via email.");
  }
}
