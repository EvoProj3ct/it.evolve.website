"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, LogIn, ShoppingCart, UserRound } from "lucide-react";
import { useGuestCart } from "@/lib/ecommerce/guest-cart";
import { visibleShopProducts, type ProductId } from "@/lib/ecommerce/product-visibility";
import { shopApi, useShopQueryView } from "@/lib/ecommerce/shop-store";
import { ProductMark } from "./ProductMark";
import { NavInk, type NavInkPress } from "./NavInk";
import { previewShopRank, ShopRankGhost } from "./ShopRankGhost";
import styles from "./Shop.module.css";

const rankLabel = `Livello account: ${previewShopRank.name}`;

export function ShopNavigation() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [pressed, setPressed] = useState<NavInkPress | null>(null);
  const [hovered, setHovered] = useState<ProductId | null>(null);
  const { data: profile, busy: checkingProfile } = useShopQueryView(shopApi.useProfileQuery());
  const account = profile?.account;
  const { data: cart } = useShopQueryView(shopApi.useCartCountQuery(undefined, { skip: !account }));
  const guestCart = useGuestCart();
  const quantity = (account ? cart?.quantity ?? 0 : 0) + guestCart.reduce((total, line) => total + line.quantity, 0);
  const accountLabel = account?.name ?? (checkingProfile ? "Account" : "Accedi");
  const onRankPage = pathname === "/account/livelli";
  const current = visibleShopProducts.find(id => pathname.startsWith(`/shop/${id}`));
  const highlighted = hovered ?? current;

  return (
    <header className={styles.globalHeader} data-product={current}>
      <div className={styles.logoLink}>
        <Link href="/" aria-label="Evolve, torna al sito">
          <Image src={current === "e-led" ? "/logo_bianco.png" : "/logoEvolve.png"} alt="Evolve" width={61} height={49} priority />
        </Link>
        <Link href="/shop/e-linker" className={styles.shopWord}>shop</Link>
      </div>
      <nav ref={navRef} className={styles.productLinks} aria-label="Prodotti Evolve" onPointerLeave={() => setHovered(null)}>
        {visibleShopProducts.map(id => <Link key={id} data-nav-key={id} href={`/shop/${id}`} aria-current={current === id ? "page" : undefined} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button > 0) return;
          setHovered(id); setPressed(current => ({ key: id, serial: (current?.serial ?? 0) + 1 }));
        }} onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(id); }} onFocus={() => setHovered(id)} onBlur={() => setHovered(null)}>
          <span data-nav-label className={styles.navLabel}>{id}</span>
        </Link>)}
        <NavInk active={highlighted} navRef={navRef} pressed={pressed} />
      </nav>
      <div className={styles.headerActions}>
        <Link href="/" className={styles.backToSite}><span>Il mondo Evolve</span><ArrowUpRight size={14} /></Link>
        <Link href="/carrello" prefetch={false} className={styles.headerTool} aria-label={quantity ? `Il tuo carrello, ${quantity} ${quantity === 1 ? "articolo" : "articoli"}` : "Il tuo carrello"} aria-current={pathname === "/carrello" ? "page" : undefined} title="Il tuo carrello">
          <ShoppingCart size={18} aria-hidden="true" />
          {quantity > 0 && <span className={styles.cartBadge} aria-hidden="true">{quantity}</span>}
        </Link>
        <Link href={account || checkingProfile ? "/account" : "/account/login"} prefetch={false} className={`${styles.headerTool} ${styles.headerAccount}`} data-guest={!account && !checkingProfile} aria-current={pathname.startsWith("/account") && !onRankPage ? "page" : undefined} title={account ? `Il tuo profilo · ${account.name}` : accountLabel}>
          {account || checkingProfile ? <UserRound size={17} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
          <span>{accountLabel}</span>
        </Link>
        {account && <Link href="/account/livelli" prefetch={false}
          className={`${styles.headerTool} ${styles.headerRank}`}
          aria-label={rankLabel} title={rankLabel}
          aria-current={onRankPage ? "page" : undefined}>
          <ShopRankGhost rank={previewShopRank} />
        </Link>}
      </div>
    </header>
  );
}

export function ProductNavigation({ product }: { product: ProductId }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [pressed, setPressed] = useState<NavInkPress | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [section, setSection] = useState("scopri");
  const root = `/shop/${product}`;
  useEffect(() => {
    const readHash = () => setSection(window.location.hash === "#configura" ? "configura" : "scopri");
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [pathname]);
  const selected = pathname === "/shop/e-linker/configura" ? null
    : pathname.endsWith("/documentazione") ? "guide" : pathname.endsWith("/app") ? "app" : section;
  const highlighted = hovered ?? selected;
  const tabs = [
    { id: "scopri", label: "Scopri", href: root },
    { id: "configura", label: "Configura", href: `${root}#configura` },
    { id: "guide", label: "Guide", href: `${root}/documentazione` },
    ...(product === "e-disk" ? [{ id: "app", label: "App", href: `${root}/app` }] : []),
  ];
  return (
    <div className={styles.productHeader} data-product={product}>
      <Link href={root} className={styles.productIdentity} onClick={() => setSection("scopri")}>
        <ProductMark product={product} className={styles.productMark} />
        <span>{product}<span className={styles.identityDot}>.</span></span>
      </Link>
      <nav ref={navRef} aria-label={`Esplora ${product}`} className={styles.sectionLinks} onPointerLeave={() => setHovered(null)}>
        {tabs.map(tab => <Link key={tab.id} data-nav-key={tab.id} href={tab.href} aria-current={selected === tab.id ? "page" : undefined} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button > 0) return;
          setSection(tab.id); setHovered(tab.id); setPressed(current => ({ key: tab.id, serial: (current?.serial ?? 0) + 1 }));
        }} onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(tab.id); }} onFocus={() => setHovered(tab.id)} onBlur={() => setHovered(null)}>
          <span data-nav-label className={styles.navLabel}>{tab.label}{tab.id === "app" && <ArrowUpRight size={12} />}</span>
        </Link>)}
        <Link className={styles.navCta} href={`${root}${product === "e-disk" ? "#incidi" : "#configura"}`} onClick={() => setSection(product === "e-disk" ? "incidi" : "configura")}>{product === "e-disk" ? "Crea la tua musica" : product === "e-led" ? "Accendi la tua idea" : "Personalizza"} <ArrowUpRight size={14} /></Link>
        <NavInk active={highlighted} navRef={navRef} pressed={pressed} />
      </nav>
    </div>
  );
}
