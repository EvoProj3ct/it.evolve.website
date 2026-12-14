export const salesTermsVersion = "2026-12-14-2";
export const initialSalesTermsVersion = "2026-12-14";

export const shopSeller = {
  name: "Evolve Srls",
  address: "Via Ciciliano 59/b, 00036 Palestrina (RM), Italia",
  vat: "18138881000",
  email: "infoevolvecompany@gmail.com",
};

export const standardWithdrawal = "Se acquisti come consumatore, per gli articoli standard hai 14 giorni dalla consegna per comunicare il recesso.";

type SalesTermsSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
  fields?: readonly string[];
};

const salesTerms20261214: readonly SalesTermsSection[] = [
  {
    id: "venditore", title: "Venditore, assistenza e reclami",
    paragraphs: [
      `Queste condizioni disciplinano gli acquisti su Evolve Shop. Il venditore è ${shopSeller.name}, ${shopSeller.address}, P. IVA ${shopSeller.vat}. Per assistenza, reclami e informazioni sugli ordini puoi scrivere a ${shopSeller.email}. Indica il codice ordine, se disponibile.`,
    ],
  },
  {
    id: "ordine", title: "Acquisto, prezzi e pagamento",
    paragraphs: [
      "Puoi acquistare con un account oppure come ospite. Scegli i prodotti, aggiungili al carrello, inserisci i dati e controlla il riepilogo. Puoi correggere i dati e le quantità prima di inviare l’ordine. Il totale indicato comprende IVA, costi di consegna applicabili ed eventuali sconti.",
      "Il pulsante «Ordina con obbligo di pagare» invia l’ordine. Il pagamento avviene su Stripe Checkout con i metodi disponibili per l’acquisto. Dopo l’esito positivo riceverai via email la conferma, il riepilogo e la copia delle condizioni accettate. Le condizioni sono consultabili in italiano e puoi conservarle tramite l’email o la stampa della pagina.",
    ],
  },
  {
    id: "consegna", title: "Consegna, ritiro e ordini su misura",
    paragraphs: [
      "Il checkout mostra le destinazioni servite, le modalità disponibili, il costo e le indicazioni su consegna o ritiro. Per le spedizioni tracciate ricevi il codice di tracking dopo la spedizione. Per il ritiro ricevi l’indirizzo quando l’ordine è pronto. Se non concordiamo un termine diverso, consegniamo entro 30 giorni dalla conclusione del contratto.",
      "Quando l’ordine include un design su misura con logo, la produzione parte dopo l’approvazione della proposta. Le prime due richieste di correzione sono incluse. Ogni eventuale revisione a pagamento richiede un accordo separato. Carica solo contenuti che sei autorizzato a utilizzare. Usiamo il file per sviluppare la proposta e realizzare l’ordine.",
    ],
  },
  {
    id: "recesso", title: "Recesso, restituzione e rimborso",
    paragraphs: [
      `${standardWithdrawal} Se lo stesso ordine standard viene consegnato in più spedizioni, il termine decorre dal ricevimento dell’ultimo bene. Invia una dichiarazione esplicita, anche via email a ${shopSeller.email}. Puoi usare il modulo tipo qui sotto.`,
      "Restituisci i beni entro 14 giorni dalla comunicazione del recesso secondo le istruzioni che ti comunichiamo. Il costo diretto della restituzione per recesso è a tuo carico. Puoi essere responsabile della diminuzione di valore dovuta a manipolazioni che eccedono quanto serve a verificare natura, caratteristiche e funzionamento del bene.",
      "Rimborsiamo i pagamenti ricevuti, compreso il costo della consegna standard quando dovuto, entro 14 giorni da quando riceviamo la comunicazione. Possiamo attendere di ricevere i beni o la prova della spedizione, a seconda di quale evento avviene prima. Usiamo lo stesso mezzo di pagamento, salvo diverso accordo senza costi per te. Gli eventuali supplementi per una consegna più costosa di quella standard restano esclusi dal rimborso.",
      "L’articolo 59 del Codice del consumo esclude il recesso per i beni confezionati su misura o chiaramente personalizzati, per esempio un portachiavi realizzato con il tuo nome o logo. La sola scelta tra colori o forme standard lascia applicabili le regole ordinarie. La garanzia legale per i difetti vale anche sui beni personalizzati.",
    ],
  },
  {
    id: "modulo-recesso", title: "Modulo tipo di recesso",
    paragraphs: [
      `Destinatario: ${shopSeller.name}, ${shopSeller.address}, ${shopSeller.email}.`,
      "Con la presente comunico il recesso dal mio contratto di vendita per i beni indicati qui di seguito.",
    ],
    fields: ["Beni interessati e codice ordine", "Data dell’ordine e data di ricezione", "Nome, cognome e indirizzo del consumatore", "Data e firma, se il modulo è inviato su carta"],
  },
  {
    id: "garanzia", title: "Garanzia legale di conformità",
    paragraphs: [
      `Se acquisti come consumatore, ${shopSeller.name} risponde dei difetti di conformità presenti alla consegna che si manifestano entro due anni. Il Codice del consumo stabilisce quando puoi chiedere riparazione o sostituzione senza spese oppure, nei casi previsti, riduzione del prezzo o risoluzione del contratto. Si applicano le eventuali estensioni previste dalla legge. Per assistenza scrivi a ${shopSeller.email} e indica il codice ordine e il problema riscontrato.`,
    ],
  },
];

const salesTermsByVersion: Readonly<Record<string, readonly SalesTermsSection[]>> = {
  "2026-12-14-2": salesTerms20261214,
};

export function salesTermsForVersion(version: string) {
  return Object.hasOwn(salesTermsByVersion, version) ? salesTermsByVersion[version] : undefined;
}

export function salesTermsText(title: string) {
  const sections = salesTermsForVersion(salesTermsVersion);
  if (!sections) throw new Error("Missing sales terms for the current version");
  return [
    `${title} · Versione ${salesTermsVersion}`,
    ...sections.map(({ title, paragraphs, fields }) =>
      [title, ...paragraphs, ...(fields ? [fields.map(field => `• ${field}`).join("\n")] : [])].join("\n\n")),
    "Avviso UE sulla garanzia legale e informazioni per l’Italia\nhttps://europa.eu/youreurope/garanzie",
  ].join("\n\n");
}
