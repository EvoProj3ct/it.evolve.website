"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FeedbackOverlay } from "@/components/FeedbackOverlay";
import { sendContactMessage } from "./actions";
import { ContactPigeonIcon } from "./ContactIllustration";
import styles from "./contact.module.css";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, { attempt: 0 }, "/contact");
  const { values } = state;

  return (
    <>
      <form action={action} aria-describedby="contact-privacy" aria-busy={pending} className={styles.form}>
        <div key={state.attempt} className={styles.fields}>
          <label>
            Nome
            <input name="name" autoComplete="name" minLength={2} maxLength={100} defaultValue={values?.name} required />
          </label>
          <label>
            <span>Azienda <span className={styles.optional}>(facoltativa)</span></span>
            <input name="company" autoComplete="organization" maxLength={120} defaultValue={values?.company} />
          </label>
          <label className={styles.wide}>
            Email
            <input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={values?.email} required />
          </label>
          <label className={styles.wide}>
            Messaggio
            <textarea name="message" rows={5} minLength={6} maxLength={4000} defaultValue={values?.message} required />
          </label>
          <div hidden>
            <label>Sito web<input name="website" autoComplete="off" tabIndex={-1} /></label>
          </div>
        </div>
        <p id="contact-privacy" className={styles.privacy}>
          Usiamo i tuoi dati per rispondere alla richiesta. <Link href="/privacy#contatti">Informativa privacy</Link>
        </p>
        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? "Invio in corso…" : "Invia messaggio"}
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true" className={styles.status} data-status={pending ? undefined : state.status}>
        {!pending && state.message}
      </div>
      {!pending && state.status === "success" && (
        <FeedbackOverlay key={state.attempt} confirmed visualOnly>
          <ContactPigeonIcon className={styles.confirmationPigeon} />
          <strong>Messaggio inviato</strong>
        </FeedbackOverlay>
      )}
    </>
  );
}
