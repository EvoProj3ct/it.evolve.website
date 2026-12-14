import Image from "next/image";
import Link from "next/link";
import { shopLegalPath } from "@/lib/ecommerce/legal-documents";
import { shopSeller, standardWithdrawal } from "@/lib/ecommerce/sales-terms";
import styles from "./ShopPurchaseInformation.module.css";

export function LegalGuaranteeNotice({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  return <details className={styles.guarantee} open={initiallyOpen || undefined}>
    <summary>I tuoi diritti di garanzia legale</summary>
    <a href="/shop/avviso-garanzia-legale-it.png" aria-label="Apri l’avviso ufficiale sulla garanzia legale a dimensione intera">
      <Image src="/shop/avviso-garanzia-legale-it.png" width={1654} height={2339} unoptimized
        alt="Avviso UE sulla garanzia legale. Per i beni di consumo hai almeno due anni di garanzia di conformità. Rivolgiti al venditore per chiedere i rimedi previsti dalla legge." />
    </a>
    <a href="https://europa.eu/youreurope/garanzie">Leggi l’avviso e i diritti di garanzia sul portale La tua Europa</a>
  </details>;
}

export function ShopPurchaseInformation({ product = false }: { product?: boolean }) {
  const salesPath = shopLegalPath("condizioni-vendita");
  return <aside className={styles.information} aria-label="Informazioni prima dell’acquisto">
    {product && <div>
      <p><strong>Venditore e fabbricante</strong> {shopSeller.name}, {shopSeller.address}.</p>
      <p><a href={`mailto:${shopSeller.email}`}>{shopSeller.email}</a> · <Link href="/shop/e-linker/documentazione#sicurezza">Istruzioni e avvertenze</Link></p>
    </div>}
    <p>{standardWithdrawal}</p>
    <div className={styles.links}>
      <Link href={salesPath}>Condizioni di vendita</Link>
      <Link href={`${salesPath}#recesso`}>Recesso e resi</Link>
    </div>
    <LegalGuaranteeNotice />
  </aside>;
}
