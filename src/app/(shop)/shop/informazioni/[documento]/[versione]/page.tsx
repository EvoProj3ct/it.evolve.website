import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shopLegalDocuments, shopLegalPath, type ShopLegalDocument } from "@/lib/ecommerce/legal-documents";
import { initialSalesTermsVersion, salesTermsForVersion, shopSeller } from "@/lib/ecommerce/sales-terms";
import { LegalGuaranteeNotice } from "@/components/shop/ShopPurchaseInformation";
import styles from "@/components/legal/LegalPage.module.css";
import documentStyles from "./ShopLegal.module.css";

const email = shopSeller.email;
const contact = <a href={`mailto:${email}`}>{email}</a>;
const seller = "Evolve Srls, Via Ciciliano 59/b, 00036 Palestrina (RM), P. IVA 18138881000";

const sections = {
  "condizioni-account": [
    { id: "servizio", title: "L’account Evolve", content: <>
      <p>L’account dello shop è gratuito. Puoi usarlo per consultare i tuoi ordini, seguire le spedizioni, salvare configurazioni e gestire le proposte di design. Puoi acquistare anche come ospite.</p>
      <p>Registrare un account non comporta alcun acquisto. Ogni ordine è regolato dalle <Link href={shopLegalPath("condizioni-vendita")}>condizioni di vendita e acquisto</Link> presentate al checkout.</p>
    </> },
    { id: "uso", title: "Registrazione e uso dell’account", content: <>
      <p>Usa un indirizzo email a cui hai accesso e completa la verifica dal messaggio che ti inviamo. Mantieni aggiornati i tuoi dati e custodisci le credenziali. Scrivici se sospetti un accesso non autorizzato.</p>
      <p>Carica solo contenuti che sei autorizzato a utilizzare. Se invii un logo per un ordine, ci autorizzi a usarlo per valutare la richiesta, preparare la proposta e realizzare l’ordine.</p>
    </> },
    { id: "chiusura", title: "Assistenza, chiusura e aggiornamenti", content: <>
      <p>Il servizio è fornito da {seller}. Per assistenza o per chiedere la chiusura dell’account scrivi a {contact}.</p>
      <p>La chiusura dell’account lascia validi gli ordini già effettuati. Gestiamo le richieste di cancellazione dei dati secondo l’<Link href={shopLegalPath("privacy-shop")}>informativa privacy dello shop</Link>.</p>
      <p>Se le condizioni cambiano, pubblichiamo una nuova versione. Le condizioni già accettate per un acquisto restano associate a quell’ordine.</p>
    </> },
  ],
  "privacy-shop": [
    { id: "titolare", title: "Titolare e contatti", content: <>
      <p>Il titolare del trattamento è {seller}. Per esercitare i tuoi diritti o chiedere informazioni scrivi a {contact}.</p>
    </> },
    { id: "dati", title: "Dati trattati e finalità", content: <>
      <ul className={styles.legalList}>
        <li><strong>Account e acquisti.</strong> Usiamo nome, email, credenziali protette, indirizzi, dati di fatturazione, configurazioni e loghi eventualmente caricati per gestire l’account o l’acquisto, produrre gli articoli e organizzare consegna e assistenza. La base giuridica è l’esecuzione del contratto o di misure precontrattuali richieste dall’utente.</li>
        <li><strong>Pagamenti.</strong> Stripe gestisce il checkout. Evolve riceve i riferimenti e gli esiti delle transazioni necessari per gestire gli ordini. I dati completi della carta sono inseriti presso il prestatore di pagamento. <a href="https://stripe.com/it/privacy">Informativa privacy Stripe</a>.</li>
        <li><strong>Contabilità e sicurezza.</strong> Conserviamo i dati richiesti dalla legge per adempiere agli obblighi fiscali e contabili. Utilizziamo log tecnici e dati di verifica per proteggere account e ordini e prevenire abusi, sulla base del nostro legittimo interesse.</li>
      </ul>
      <p>I campi obbligatori servono a fornire il servizio richiesto. Per acquistare come ospite sono necessari i dati di contatto, fatturazione e consegna applicabili all’ordine. Il salvataggio dei dati di fatturazione nel profilo è facoltativo.</p>
    </> },
    { id: "conservazione", title: "Destinatari e conservazione", content: <>
      <p>Per fornire lo shop ci avvaliamo di servizi di hosting, database, archiviazione di file ed email transazionali, di Stripe per i pagamenti e di corrieri per la consegna. Condividiamo con ciascun destinatario i dati necessari alla sua funzione.</p>
      <p>Conserviamo i dati dell’account per il tempo necessario a mantenerlo attivo. I dati degli ordini seguono i termini previsti dagli obblighi fiscali e contabili e le necessità di assistenza e tutela dei diritti. Per informazioni sulle garanzie di eventuali trasferimenti fuori dallo Spazio economico europeo puoi contattarci a {contact}.</p>
    </> },
    { id: "diritti", title: "I tuoi diritti", content: <>
      <p>Puoi chiedere accesso, rettifica, cancellazione, limitazione e portabilità dei dati e opporti al trattamento nei casi previsti. Puoi presentare un reclamo al <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati personali</a>.</p>
      <p>Per la navigazione consulta anche <Link href="/privacy">l’informativa generale Evolve</Link> e la <Link href="/cookie-policy">Cookie Policy</Link>.</p>
    </> },
  ],
  "condizioni-vendita": [
    { id: "venditore", title: "Venditore e contatti", content: <>
      <p>Il venditore è {seller}. Per assistenza, reclami e informazioni sugli ordini puoi scrivere a {contact} indicando il codice ordine, se disponibile.</p>
    </> },
    { id: "ordine", title: "Ordine, prezzo e pagamento", content: <>
      <p>Puoi acquistare con un account oppure come ospite. Prima di inoltrare l’ordine puoi correggere i dati e controllare articoli, quantità, personalizzazioni, imposte, sconti e costi di consegna. Il totale indicato nel riepilogo è l’importo da pagare.</p>
      <p>La conferma dell’ordine comporta un obbligo di pagamento. Il pagamento avviene su Stripe Checkout con i metodi mostrati in quel passaggio. All’email indicata nell’ordine inviamo la conferma del pagamento e gli aggiornamenti previsti. L’<Link href={shopLegalPath("privacy-shop")}>informativa privacy dello shop</Link> spiega come vengono trattati i tuoi dati.</p>
    </> },
    { id: "consegna", title: "Consegna, ritiro e personalizzazione", content: <>
      <p>Prima di ordinare trovi le modalità disponibili, il costo e le informazioni di consegna o ritiro. Per le spedizioni tracciate il codice viene comunicato quando il pacco viene spedito. Per il ritiro ricevi l’indirizzo quando è pronto.</p>
      <p>Per un design su misura con logo, Evolve prepara una proposta da approvare prima della produzione. Le prime due richieste di correzione sono incluse. Le eventuali modifiche a pagamento richiedono un accordo separato.</p>
    </> },
    { id: "recesso", title: "Recesso e resi", content: <>
      <p>Per gli acquisti da consumatore, quando si applica il diritto di recesso, puoi esercitarlo entro 14 giorni dal ricevimento dei beni con una dichiarazione esplicita, anche via email a {contact}. Puoi usare il <Link href="#modulo-recesso">modulo tipo riportato qui sotto</Link>. Ti comunicheremo le istruzioni per la restituzione.</p>
      <p>I beni vanno restituiti entro 14 giorni dalla comunicazione di recesso. Rimborsiamo il prezzo e, quando dovuti, i costi della consegna standard con lo stesso mezzo di pagamento, salvo diverso accordo. Possiamo attendere la restituzione o la prova della spedizione prima di rimborsare. Il costo diretto del reso è a carico del consumatore solo se gli è stato comunicato prima dell’acquisto.</p>
      <p>Il diritto di recesso è escluso per i beni confezionati su misura o chiaramente personalizzati, nei casi previsti dall’articolo 59 del Codice del consumo. Scegliere tra colori o varianti standard non basta da solo a escludere il recesso. La garanzia legale si applica anche ai beni personalizzati.</p>
    </> },
    { id: "modulo-recesso", title: "Modulo tipo di recesso", content: <>
      <p>Destinatario <strong>{seller}</strong>, {contact}.</p>
      <p>Con la presente comunico il recesso dal mio contratto di vendita per i beni indicati di seguito.</p>
      <ul className={styles.legalList}>
        <li>Beni interessati e codice ordine</li>
        <li>Data dell’ordine e data di ricezione</li>
        <li>Nome, cognome e indirizzo del consumatore</li>
        <li>Data e firma, se il modulo è inviato su carta</li>
      </ul>
    </> },
    { id: "garanzia", title: "Garanzia legale e reclami", content: <>
      <p>Per i beni acquistati da consumatori, la garanzia legale di conformità copre i difetti che si manifestano entro due anni dalla consegna, secondo il Codice del consumo. I rimedi previsti includono riparazione o sostituzione senza spese e, nelle condizioni di legge, riduzione del prezzo o risoluzione del contratto. Per richiedere assistenza scrivi a {contact}.</p>
    </> },
  ],
} satisfies Record<ShopLegalDocument, { id: string; title: string; content: React.ReactNode }[]>;

type Props = { params: Promise<{ documento: string; versione: string }> };

async function getDocument(params: Props["params"]) {
  const { documento, versione } = await params;
  if (!Object.hasOwn(shopLegalDocuments, documento)) notFound();
  const id = documento as ShopLegalDocument;
  const document = shopLegalDocuments[id];
  const salesSections = id === "condizioni-vendita" ? salesTermsForVersion(versione) : undefined;
  if (id === "condizioni-vendita" ? !salesSections && versione !== initialSalesTermsVersion : versione !== document.version) notFound();
  return { id, title: document.title, version: versione, salesSections };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = await getDocument(params);
  return { title: `${title} — Evolve Shop` };
}

export default async function ShopLegalPage({ params }: Props) {
  const { id, title, version, salesSections } = await getDocument(params);
  const entries = salesSections
    ? salesSections.map(entry => ({
      ...entry,
      content: <>
        {entry.paragraphs.map(paragraph => <p key={paragraph}>{paragraph.includes(email)
          ? paragraph.split(email).map((part, index) => index ? <span key={index}>{contact}{part}</span> : part)
          : paragraph}</p>)}
        {entry.id === "ordine" && <p><Link href={shopLegalPath("privacy-shop")}>Informativa privacy dello shop</Link></p>}
        {entry.id === "recesso" && <p><a href="#modulo-recesso">Vai al modulo tipo di recesso</a></p>}
        {entry.fields && <ul className={styles.legalList}>{entry.fields.map(field => <li key={field}>{field}</li>)}</ul>}
        {entry.id === "garanzia" && <LegalGuaranteeNotice initiallyOpen />}
      </>,
    }))
    : sections[id];
  const date = version.slice(0, 10);
  return <main id="shop-content" className={`${styles.page} ${documentStyles.page}`}>
    <article className={styles.inner}>
      <header className={documentStyles.heading}>
        <h1>{title}</h1>
        <p>Versione {version} · <time dateTime={date}>{new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))}</time></p>
      </header>
      <div className={styles.document}>
        <nav className={styles.index} aria-label="Indice del documento">
          <ol>{entries.map(entry => <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>)}</ol>
        </nav>
        <div className={`${styles.content} ${documentStyles.content}`}>
          {entries.map(entry => <section key={entry.id} id={entry.id} className={styles.section} aria-labelledby={`${entry.id}-title`}>
            <h2 id={`${entry.id}-title`}>{entry.title}</h2>
            {entry.content}
          </section>)}
          <nav className={styles.related} aria-label="Documenti collegati">
            {(Object.keys(shopLegalDocuments) as ShopLegalDocument[]).filter(key => key !== id).map(key =>
              <Link key={key} href={shopLegalPath(key)}>{shopLegalDocuments[key].title}</Link>)}
          </nav>
        </div>
      </div>
    </article>
  </main>;
}
