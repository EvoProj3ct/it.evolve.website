import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { shopSeller } from "@/lib/ecommerce/sales-terms";
import { ContactForm } from "./ContactForm";
import { ContactIllustration } from "./ContactIllustration";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contatti — Evolve",
  description: "Scrivi a Evolve per un progetto, una collaborazione o una domanda sullo shop.",
};

export default function ContactPage() {
  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <h1>Parliamone<span>.</span></h1>
          <p>Per un progetto, una collaborazione o una domanda sullo shop.</p>
        </div>
        <div className={styles.illustration}><ContactIllustration /></div>
        <section className={styles.panel} aria-labelledby="contact-form-title">
          <h2 id="contact-form-title">Scrivici</h2>
          <ContactForm />
          <a className={styles.directEmail} href={`mailto:${shopSeller.email}`}>
            {shopSeller.email} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </section>
      </div>
    </main>
  );
}
