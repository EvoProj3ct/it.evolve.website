"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { ArrowUp, ArrowUpRight, BookOpen, Check, CircleDot, Download, Eraser, Gift, MoveHorizontal, Palette, Pause, Play, Plus, RotateCcw, Shapes, Smartphone, Sparkles, TreePine, Type, Upload, Volume2, VolumeX, X } from "lucide-react";
import {
  cleanKeyringLettering, defaultKeyringLettering, keyringAllowsLettering, keyringDesignLabels, keyringFontNames, keyringFonts,
  keyringHoleName, keyringHoleOptions, keyringRaisedFontName, keyringReliefForFace, keyringReliefNames, keyringReliefs, keyringSizesForRelief,
  keyringTextLimit, keyringTextOrientationNames, keyringTextOrientations, keyringTextSizeNames,
  type KeyringFace, type KeyringFont, type KeyringLettering, type KeyringRelief, type KeyringTextOrientation, type KeyringTextSize,
} from "@evolve/ecommerce-server/keyring-design";
import { isLinkerOfferKind, linkerBundleSize, linkerBundleSizes, linkerOfferKind, type LinkerOfferKind } from "@evolve/ecommerce-server/keyring-offers";
import { ProductMark } from "./ProductMark";
import { LinkerBundleArtwork } from "./LinkerBundleArtwork";
import { LinkerColorCarousel } from "./LinkerColorCarousel";
import { LinkerPile } from "./LinkerPile";
import { LinkerStoryCarousel } from "./LinkerStoryCarousel";
import { ShopPurchaseInformation } from "./ShopPurchaseInformation";
import { KeyringSymbolPanel } from "./KeyringSymbolPanel";
import { keyringSymbolVisibleOn, layoutKeyringSymbols, pinKeyringSymbols, removeKeyringSymbol, saveKeyringSymbolPosition } from "./keyringSymbols";
import { ProductColorPicker } from "./ProductColorPicker";
import { CartoonNotes } from "./CartoonNotes";
import { BundleDiscFields, EDiskBundle, EDiskDiscStudio, EDiskGiftIdeas, EDiskRecordDemo, type BundleDisc, type DiscSource } from "./EDiskRecords";
import { RecordDemoAudio } from "./RecordDemoAudio";
import { ConfiguredPurchase } from "./ConfiguredPurchase";
import { RelatedProducts } from "./RelatedProducts";
import type { KeyringEditor } from "./ProductScene";
import { colorName, defaultConfiguration, KEYRING_SHAPES, LINKER_LOGO_MIN_BUNDLE_SIZE, LINKER_PRESETS, PRODUCTS, productColors, type LogoAsset, type ProductConfiguration, type ProductId } from "./products";
import styles from "./Shop.module.css";

const ProductScene = dynamic(() => import("./ProductScene"), { ssr: false, loading: () => <span className={styles.sceneLoading}>L’oggetto prende forma…</span> });
const swatchStyle = (color: string) => ({ "--swatch": color } as CSSProperties);
const PRESETS = [
  { name: "Evolve", primary: "#72C94F", secondary: "#114928" },
  { name: "Pop", primary: "#8651FF", secondary: "#C1FF00" },
  { name: "Sunset", primary: "#FF7638", secondary: "#F7BAD5" },
];
const DISK_PRESETS = [
  ...PRESETS,
  { name: "Lagoon", primary: "#3154F4", secondary: "#77C8FF" },
  { name: "Cherry", primary: "#660000", secondary: "#FF6666" },
  { name: "Afterhours", primary: "#171B19", secondary: "#CABEE6" },
];

export function ShopProductExperience({ product }: { product: Exclude<ProductId, "e-led"> }) {
  const info = PRODUCTS[product];
  const isDisk = product === "e-disk";
  const [configuration, setConfiguration] = useState<ProductConfiguration>(() => defaultConfiguration(product));
  const [logoAttachment, setLogoAttachment] = useState<LogoAsset | null>(null);
  const [face, setFace] = useState<KeyringFace>("front");
  const [canvasTool, setCanvasTool] = useState<KeyringEditor["tool"] | "shape" | "colors">("rotate");
  const [symbolSelection, setSymbolSelection] = useState<number>();
  const shapeTool = useRef<HTMLButtonElement>(null);
  const colorsTool = useRef<HTMLButtonElement>(null);
  const textTool = useRef<HTMLButtonElement>(null);
  const symbolTool = useRef<HTMLButtonElement>(null);
  const [viewerTheme, setViewerTheme] = useState<"light" | "dark">("dark");
  const [diskOffer, setDiskOffer] = useState<"device" | "bundle">("device");
  const [linkerOffer, setLinkerOffer] = useState<LinkerOfferKind | null>(null);
  const [bundleDiscs, setBundleDiscs] = useState<BundleDisc[]>(() =>
    ["#cabee6", "#ffab8a", "#b4df7b"].map((color, index) => ({ title: `Disco ${index + 1}`, color, dedication: "", trackUrl: "" })));
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (isDisk) {
      if (query.get("offerta") === "bundle") setDiskOffer("bundle");
    } else {
      const kind = query.get("tipo");
      setLinkerOffer(isLinkerOfferKind(kind) ? kind : "e-linker");
    }
  }, [isDisk]);
  const linkerCount = linkerBundleSize(linkerOffer) ?? 1;
  const canAttachLogo = !isDisk && linkerCount >= LINKER_LOGO_MIN_BUNDLE_SIZE;
  const orderLogo = canAttachLogo ? logoAttachment : null;
  const [discSource, setDiscSource] = useState<DiscSource>("ai");
  const presets = isDisk ? DISK_PRESETS : LINKER_PRESETS;
  const deferredConfiguration = useDeferredValue(configuration);
  const previewConfiguration = canvasTool === "symbol" || canvasTool === "erase" ? configuration : deferredConfiguration;
  const symbols = configuration.keyring.symbols ?? [];
  const activeSymbol = symbolSelection !== undefined && symbols[symbolSelection] && keyringSymbolVisibleOn(symbols[symbolSelection], face)
    ? symbolSelection : symbols.findLastIndex(symbol => keyringSymbolVisibleOn(symbol, face));
  const symbolLayout = useMemo(() => layoutKeyringSymbols(configuration), [configuration]);
  const placedSymbols = symbolLayout.filter(symbol => symbol !== null);
  const unplacedSymbols = symbolLayout.length !== placedSymbols.length;
  const activeLettering = configuration.keyring[face];
  const activeRelief = keyringReliefForFace(face, activeLettering.relief);
  const availableSizes = keyringSizesForRelief(activeRelief);
  const frontText = keyringAllowsLettering(configuration.shape, "front") ? configuration.text : "";
  const activeText = face === "front" ? frontText : configuration.keyring.back.text;
  const hasLettering = Boolean(activeText.trim());
  const hasLogotype = symbols.some(symbol => symbol.face === face && symbol.size === "logotype");
  const canUseLogotype = useMemo(() => {
    const choices = configuration.keyring.symbols;
    const selected = choices?.[activeSymbol];
    if (canvasTool !== "symbol" || !choices || !selected || selected.mode === "cut" || hasLettering) return false;
    const nextLayout = layoutKeyringSymbols(configuration, choices.map((symbol, index) =>
      index === activeSymbol ? { ...symbol, size: "logotype" } : symbol));
    return Boolean(nextLayout[activeSymbol]) && symbolLayout.every((symbol, index) => !symbol || Boolean(nextLayout[index]));
  }, [activeSymbol, canvasTool, configuration, hasLettering, symbolLayout]);
  const toolPanel = canvasTool === "shape" || canvasTool === "colors" || canvasTool === "text" || canvasTool === "symbol" ? canvasTool : null;
  const faceLabel = face === "front" ? "sul fronte" : "sul retro";
  const panelTitle = toolPanel === "shape" ? "Scegli la forma" : toolPanel === "colors" ? "Colori"
    : `${toolPanel === "symbol" ? "Simboli" : "Scritta"} ${faceLabel}`;
  const textLimit = (side: KeyringFace) => {
    const lettering = configuration.keyring[side];
    return keyringTextLimit(configuration.shape, lettering.orientation, lettering.size, keyringReliefForFace(side, lettering.relief));
  };
  const invalidFaces = (["front", "back"] as const).filter(side =>
    (side === "front" ? frontText : configuration.keyring.back.text).trim().length > textLimit(side));
  const changeLettering = (side: KeyringFace, patch: Partial<KeyringLettering>) => setConfiguration(current => keyringAllowsLettering(current.shape, side) ? ({
    ...current, keyring: { ...current.keyring, [side]: { ...current.keyring[side], ...patch } },
  }) : current);
  const changeRelief = (relief: KeyringRelief) => {
    if (face === "back") return;
    const sizes = keyringSizesForRelief(relief);
    changeLettering(face, {
      relief,
      size: sizes.includes(activeLettering.size) ? activeLettering.size : sizes[sizes.length - 1],
      ...(relief === "raised" && { font: defaultKeyringLettering.font }),
    });
  };
  const changeText = (value: string, side = face) => {
    const text = cleanKeyringLettering(value);
    setConfiguration(current => {
      if (!keyringAllowsLettering(current.shape, side)) return current;
      let keyring = current.keyring;
      if (!text && keyring.symbols?.length) {
        keyring = { ...keyring, symbols: pinKeyringSymbols(current) };
      } else if (text.trim() && keyring.symbols?.some(symbol => symbol.face === side && symbol.size === "logotype")) {
        const symbols = keyring.symbols.map(symbol => symbol.face === side && symbol.size === "logotype"
          ? { ...symbol, size: "large" as const } : symbol);
        keyring = { ...keyring, symbols };
      }
      return side === "front" ? { ...current, keyring, text }
        : { ...current, keyring: { ...keyring, back: { ...keyring.back, text } } };
    });
  };
  function eraseSymbol(index: number) {
    setConfiguration(current => removeKeyringSymbol(current, index));
    setSymbolSelection(undefined);
  }
  const changeHole = (hole: string) => setConfiguration(current =>
    current.keyring.hole === hole || !keyringHoleName(current.shape, hole) ? current
      : { ...current, keyring: { ...current.keyring, hole } });
  const changeShape = (shape: ProductConfiguration["shape"]) => setConfiguration(current => ({
    ...current,
    shape,
    keyring: {
      ...current.keyring,
      hole: keyringHoleName(shape, current.keyring.hole) ? current.keyring.hole : keyringHoleOptions(shape)[0].id,
    },
  }));
  function selectFace(side: KeyringFace) {
    setFace(side);
    if (canvasTool === "text" && !keyringAllowsLettering(configuration.shape, side)) setCanvasTool("rotate");
  }
  function toggleTextTool() {
    if (canvasTool === "text") {
      setCanvasTool("rotate");
      return;
    }
    if (!keyringAllowsLettering(configuration.shape, face)) setFace("back");
    setCanvasTool("text");
  }
  const canvasEditor: KeyringEditor = {
    face,
    tool: canvasTool === "shape" || canvasTool === "colors" ? "rotate" : canvasTool,
    selectedSymbol: activeSymbol,
    onHole: changeHole,
    onText: changeLettering,
    onSelectSymbol: setSymbolSelection,
    onSymbol: (index, position) => setConfiguration(current => saveKeyringSymbolPosition(current, index, position)),
    onErase: (side, target) => target === "text" ? changeText("", side) : eraseSymbol(target),
  };
  const toolHint = isDisk ? "Trascina per ruotare"
    : canvasTool === "hole" ? "Trascina il foro"
    : canvasTool === "text" ? (activeText.trim() ? "Trascina la scritta" : "Inserisci una scritta per spostarla")
    : canvasTool === "symbol" ? (symbols[activeSymbol]?.size === "logotype" ? "Logotipo centrato"
      : activeSymbol >= 0 ? "Trascina un simbolo" : "Aggiungi un simbolo")
    : canvasTool === "erase" ? "Clicca sul dettaglio da cancellare" : "Ruota liberamente in 3D";
  function closeToolPanel() {
    const button = toolPanel === "shape" ? shapeTool : toolPanel === "colors" ? colorsTool
      : toolPanel === "symbol" ? symbolTool : textTool;
    button.current?.focus();
    setCanvasTool("rotate");
  }
  const heroConfiguration = useMemo(() => defaultConfiguration(product), [product]);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [heroSoundOn, setHeroSoundOn] = useState(false);
  const [heroSoundPending, setHeroSoundPending] = useState(false);
  const [heroSoundError, setHeroSoundError] = useState("");
  const [recordPlaying, setRecordPlaying] = useState(true);
  const [viewReset, setViewReset] = useState(0);
  const [sceneError, setSceneError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const uploadSequence = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const heroAudio = useRef<RecordDemoAudio | null>(null);
  const heroAudioSequence = useRef(0);

  useEffect(() => () => { uploadSequence.current++; }, []);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (motion.matches) { setHeroPlaying(false); setRecordPlaying(false); } };
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (heroPlaying) void video.play().catch(() => setHeroPlaying(false));
    else video.pause();
  }, [heroPlaying]);
  useEffect(() => {
    if (isDisk) return;
    const updateVisibility = () => setShowBackToTop(window.scrollY > 280);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [isDisk]);
  useEffect(() => {
    if (!isDisk) return;
    const stop = () => {
      heroAudioSequence.current++;
      heroAudio.current?.stop(); setHeroSoundOn(false); setHeroSoundPending(false);
    };
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }, { threshold: .02 });
    if (heroRef.current) observer.observe(heroRef.current);
    const onVisibilityChange = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { heroAudioSequence.current++; heroAudio.current?.stop(); observer.disconnect(); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, [isDisk]);
  useEffect(() => {
    if (!heroSoundOn) return;
    const token = heroAudioSequence.current;
    const playback = heroPlaying ? heroAudio.current?.resume() : heroAudio.current?.pause();
    void playback?.catch(() => {
      if (token !== heroAudioSequence.current) return;
      heroAudio.current?.stop(); setHeroSoundOn(false); setHeroSoundError("Non riesco a riprodurre l’audio. Tocca l’altoparlante per riprovare.");
    });
  }, [heroPlaying, heroSoundOn]);

  const toggleHeroSound = async () => {
    const token = ++heroAudioSequence.current;
    setHeroSoundError("");
    if (heroSoundOn || heroSoundPending) {
      heroAudio.current?.stop(); setHeroSoundOn(false); setHeroSoundPending(false); return;
    }
    setHeroSoundPending(true); setHeroPlaying(true);
    heroAudio.current ??= new RecordDemoAudio();
    try {
      const started = await heroAudio.current.play("rock", () => {
        if (token !== heroAudioSequence.current) return;
        heroAudioSequence.current++; setHeroSoundOn(false); setHeroSoundPending(false);
      });
      if (started && token === heroAudioSequence.current) { setHeroSoundOn(true); setHeroSoundPending(false); }
    } catch {
      if (token !== heroAudioSequence.current) return;
      heroAudio.current?.stop(); setHeroSoundPending(false); setHeroSoundError("L’audio non è disponibile in questo browser.");
    }
  };

  const uploadLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !canAttachLogo) return;
    const sequence = ++uploadSequence.current;
    setUploadError("");
    if (file.size > 2 * 1024 * 1024) { setUploadError("Scegli un file di massimo 2 MB."); return; }
    const svg = file.name.toLowerCase().endsWith(".svg") && (file.type === "image/svg+xml" || !file.type);
    if (!svg && !["image/png", "image/jpeg"].includes(file.type)) { setUploadError("Usa un logo SVG, PNG o JPG."); return; }
    setUploading(true);
    try {
      let data: string;
      if (svg) {
        data = await file.text();
        const document = new DOMParser().parseFromString(data, "image/svg+xml");
        if (document.querySelector("parsererror") || document.documentElement.localName !== "svg" || !document.querySelector("path,rect,circle,ellipse,polygon,polyline")) throw new Error("Usa un SVG con forme e tracciati. Converti il testo in tracciati prima di esportarlo.");
        if (document.querySelectorAll("*").length > 1000 || data.length > 350000) throw new Error("Il logo è molto complesso. Esporta un SVG semplificato oppure un PNG.");
        if (document.querySelector("script,foreignObject,image") || /(?:href\s*=\s*["']\s*(?:https?:|\/\/)|url\s*\(\s*["']?\s*(?:https?:|\/\/))/i.test(data)) throw new Error("Esporta un SVG autonomo, senza immagini o risorse esterne.");
      } else {
        data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Non riesco a leggere il file."));
          reader.readAsDataURL(file);
        });
        await new Promise<void>((resolve, reject) => {
          const image = new window.Image();
          image.onload = () => image.width > 4096 || image.height > 4096 ? reject(new Error("Usa un’immagine con dimensioni fino a 4096 × 4096 pixel.")) : resolve();
          image.onerror = () => reject(new Error("L’immagine non è leggibile. Prova un altro PNG o JPG."));
          image.src = data;
        });
      }
      if (sequence === uploadSequence.current) setLogoAttachment({ name: file.name, kind: svg ? "svg" : "image", data });
    } catch (error) {
      if (sequence === uploadSequence.current) setUploadError(error instanceof Error ? error.message : "Non riesco a leggere questo logo.");
    } finally {
      if (sequence === uploadSequence.current) setUploading(false);
    }
  };

  const shuffleColors = () => {
    const colors = productColors(product);
    const first = Math.floor(Math.random() * colors.length);
    const second = (first + 1 + Math.floor(Math.random() * (colors.length - 1))) % colors.length;
    setConfiguration(current => ({ ...current, primary: colors[first].hex, secondary: colors[second].hex }));
  };
  const colorPicker = <ProductColorPicker product={product} value={configuration} inViewer={!isDisk}
    onChange={(channel, hex) => setConfiguration(current => ({ ...current, [channel]: hex }))}
    onSwap={() => setConfiguration(current => ({ ...current, primary: current.secondary, secondary: current.primary }))}
    onShuffle={shuffleColors} />;
  const download = () => {
    const { primary, secondary, shape, text, logo } = configuration;
    const offer = { offer: diskOffer, includedRecords: diskOffer === "bundle" ? 3 : 0, ...(diskOffer === "bundle" && { discs: bundleDiscs }) };
    const blob = new Blob([JSON.stringify({ version: 1, product, ...offer, primary, secondary, shape, text, logo,
      note: "Copia delle scelte del configuratore." }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `evolve-${product}-configurazione.json`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  function chooseColorPreset(preset: { primary: string; secondary: string }) {
    setConfiguration(current => ({ ...current, primary: preset.primary, secondary: preset.secondary }));
    document.getElementById("config-title")?.focus({ preventScroll: true });
    document.getElementById("configura")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  const colorStudies = isDisk && (
    <section className={styles.colorStudies} aria-labelledby="studies-title">
      <h2 id="studies-title">Nei colori che preferisci<span>.</span></h2>
      <div className={styles.studyGrid}>{presets.map((preset, index) => (
        <a key={preset.name} href="#configura" className={styles.studyLink} aria-label={`Personalizza ${product}: abbinamento ${preset.name}`} onClick={event => {
          event.preventDefault();
          chooseColorPreset(preset);
        }}>
          <figure>
            <div className={styles.studyArtwork} data-study={index}>
              <ProductMark product={product} primary={preset.primary} secondary={preset.secondary} />
            </div>
            <figcaption><span>{preset.name}</span><span className={styles.studyAction}>Prova il mix <ArrowUpRight size={15} /></span></figcaption>
          </figure>
        </a>
      ))}</div>
      <p className={styles.studyNote}>Studi illustrati di colore. Modelli, finiture e tonalità sono indicativi.</p>
    </section>
  );

  const ProductEnd = isDisk ? Fragment : LinkerPile;
  return (
    <main id="shop-content" className={styles.productPage} data-product={product}>
      <section ref={heroRef} className={styles.hero} aria-labelledby="product-title">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <h1 id="product-title" ref={titleRef} tabIndex={isDisk ? undefined : -1} className={styles.productTitle}>{info.name}</h1>
            <p className={styles.heroTagline}>{info.tagline}</p>
            <p className={styles.heroDescription}>{info.description}</p>
            <div className={styles.heroActions}>
              <a href="#configura" className={styles.heroCta}>{isDisk ? "Scegli i tuoi colori" : "Personalizza"} <ArrowUpRight size={21} /></a>
              {isDisk && <a href="#incidi" className={`${styles.heroCta} ${styles.heroDiscsCta}`}>Incidi i tuoi dischi <ArrowUpRight size={21} /></a>}
              {!isDisk && <a href="#offerta-e-linker" className={`${styles.heroCta} ${styles.heroBundleCta}`}>Scopri i bundle <ArrowUpRight size={21} /></a>}
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.visualOrbit} aria-hidden="true" />
            {isDisk && <button type="button" className={styles.heroSound} data-playing={heroSoundOn && heroPlaying} aria-pressed={heroSoundOn} aria-busy={heroSoundPending} aria-label={heroSoundOn || heroSoundPending ? "Disattiva la musica" : "Ascolta la musica"} title={heroSoundOn || heroSoundPending ? "Disattiva la musica" : "Ascolta la musica"} onClick={() => void toggleHeroSound()}>{heroSoundOn || heroSoundPending ? <Volume2 size={30} strokeWidth={1.6} /> : <VolumeX size={30} strokeWidth={1.6} />}<span className={styles.soundWaves} aria-hidden="true"><i /><i /><i /></span></button>}
            {isDisk && <span className={styles.sticker} aria-hidden="true">La tua<br />musica!</span>}
            {info.video ? <video ref={videoRef} src={info.video} className={styles.heroVideo} autoPlay muted loop playsInline aria-label={`Presentazione ${product}`} /> : <ProductScene product={product} configuration={heroConfiguration} presentation playing={heroPlaying} />}
            {isDisk && !info.video && <CartoonNotes playing={heroPlaying} />}
            {isDisk && <div className={styles.filmBar}>
              <span><i /> {isDisk && heroSoundOn ? "Sound on · Rock’n’roll!" : info.video ? "Il film" : "Studio di prodotto · 3D"}</span>
              <button type="button" onClick={() => setHeroPlaying(value => !value)} aria-label={heroPlaying ? "Metti in pausa la presentazione" : "Riprendi la presentazione"}>{heroPlaying ? <Pause size={15} /> : <Play size={15} />} {heroPlaying ? "Pausa" : "Play"}</button>
            </div>}
            {heroSoundError && <p className={styles.heroSoundError} role="status">{heroSoundError}</p>}
          </div>
        </div>
      </section>

      {isDisk && <div className={styles.tickerBridge} aria-hidden="true"><div className={styles.ticker}><div>{[0, 1, 2, 3].map(index => <span key={index}>OGGETTI FISICI, IDEE DIGITALI<b>✳</b> THINK TO EVOLVE <b>✳</b> METTI UN DISCO<b>✳</b></span>)}</div></div></div>}

      {isDisk && <EDiskGiftIdeas onChoose={setDiscSource} />}

      {!isDisk && <section id="scopri" className={styles.story} aria-labelledby="story-title">
        <h2 id="story-title">{info.punchline}<span>.</span></h2>
        <LinkerStoryCarousel />
      </section>}

      {colorStudies}
      {isDisk && <><EDiskDiscStudio source={discSource} onSourceChange={setDiscSource} /><EDiskRecordDemo /><EDiskBundle onChoose={() => { setDiskOffer("bundle"); document.getElementById("offerta-edisk")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }} /></>}

      <section id="configura" className={styles.configurator} aria-labelledby="config-title">
        <div className={styles.configHeading}>
          <h2 id="config-title" tabIndex={-1}>{isDisk ? <>Unico.<br />Come te</> : "Sbizzarrisciti"}<span>.</span></h2>
          {isDisk && <p>Due colori. Trenta possibilità per ognuno. Trova la combinazione che vorresti sul tuo tavolo.</p>}
        </div>
        <div className={styles.configGrid}>
          <div className={styles.viewer} data-theme={isDisk ? undefined : viewerTheme}>
            <div className={styles.viewerTop}>
              <span><i /> {product}</span>
              <div className={styles.viewerTopActions}>
                <span>360°</span>
                {!isDisk && <div className={styles.viewerTheme} role="group" aria-label="Sfondo dell’anteprima">
                  <button type="button" aria-pressed={viewerTheme === "light"} onClick={() => setViewerTheme("light")}>Chiaro</button>
                  <button type="button" aria-pressed={viewerTheme === "dark"} onClick={() => setViewerTheme("dark")}>Scuro</button>
                </div>}
              </div>
            </div>
            <div className={styles.configScene}>
              <div className={styles.configViewport}>
                <ProductScene product={product} configuration={previewConfiguration} playing={isDisk && recordPlaying}
                  reset={viewReset} onError={setSceneError} keyringEditor={isDisk ? undefined : canvasEditor} />
              </div>
              {!isDisk && <div className={styles.keyringCanvasTools}>
                <div role="group" aria-label="Faccia del portachiavi">
                  <button type="button" aria-pressed={face === "front"} onClick={() => selectFace("front")}>Fronte</button>
                  <button type="button" aria-pressed={face === "back"} onClick={() => selectFace("back")}>Retro</button>
                </div>
                <div role="group" aria-label="Strumenti dell’anteprima">
                  <button type="button" aria-pressed={canvasTool === "rotate"} onClick={() => setCanvasTool("rotate")}><RotateCcw size={15} />Ruota</button>
                  <button type="button" ref={shapeTool} aria-expanded={toolPanel === "shape"}
                    aria-controls={toolPanel === "shape" ? "keyring-tool-panel" : undefined}
                    onClick={() => setCanvasTool(toolPanel === "shape" ? "rotate" : "shape")}><Shapes size={15} aria-hidden="true" />Forma</button>
                  <button type="button" ref={colorsTool} aria-expanded={toolPanel === "colors"}
                    aria-controls={toolPanel === "colors" ? "keyring-tool-panel" : undefined}
                    onClick={() => setCanvasTool(toolPanel === "colors" ? "rotate" : "colors")}><Palette size={15} aria-hidden="true" />Colori</button>
                  <button type="button" aria-pressed={canvasTool === "hole"} onClick={() => setCanvasTool("hole")}><CircleDot size={15} />Foro</button>
                  <button type="button" ref={textTool} aria-expanded={toolPanel === "text"}
                    aria-controls={toolPanel === "text" ? "keyring-tool-panel" : undefined}
                    onClick={toggleTextTool}><Type size={15} />Scritta</button>
                  <button type="button" ref={symbolTool} aria-expanded={toolPanel === "symbol"}
                    aria-controls={toolPanel === "symbol" ? "keyring-tool-panel" : undefined}
                    onClick={() => setCanvasTool(toolPanel === "symbol" ? "rotate" : "symbol")}><Sparkles size={15} aria-hidden="true" />Simboli</button>
                  <button type="button" aria-pressed={canvasTool === "erase"}
                    onClick={() => setCanvasTool(canvasTool === "erase" ? "rotate" : "erase")}><Eraser size={15} />Gomma</button>
                </div>
                {canvasTool === "hole" && <select aria-label="Posizione del foro" value={configuration.keyring.hole} onChange={event => changeHole(event.target.value)}>
                  {keyringHoleOptions(configuration.shape).map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>}
              </div>}
              {!isDisk && toolPanel && <section id="keyring-tool-panel" className={styles.keyringToolPanel} aria-labelledby="keyring-tool-title">
                <div className={styles.keyringToolHeading}>
                  <h3 id="keyring-tool-title">{panelTitle}</h3>
                  <button type="button" aria-label="Chiudi il pannello" onClick={closeToolPanel}><X size={16} aria-hidden="true" /></button>
                </div>
                {toolPanel === "shape" && configuration.shape === "gift" && <p className={styles.keyringSymbolHint}>
                  Nastri e fiocco sul fronte. Puoi scrivere sul retro.
                </p>}
                {toolPanel === "shape" ? <div className={styles.shapeOptions}>
                  {KEYRING_SHAPES.map(shape => (
                    <button type="button" key={shape.id} aria-pressed={configuration.shape === shape.id} onClick={() => changeShape(shape.id)}>
                      {shape.id === "tree" ? <TreePine size={23} aria-hidden="true" />
                        : shape.id === "gift" ? <Gift size={23} aria-hidden="true" /> : <span aria-hidden="true">{shape.symbol}</span>}
                      {shape.name}
                    </button>
                  ))}
                </div> : toolPanel === "colors" ? colorPicker : toolPanel === "symbol" ? <KeyringSymbolPanel face={face} symbols={symbols}
                  canUseLogotype={canUseLogotype} hasLettering={hasLettering}
                  selection={activeSymbol} onSelect={setSymbolSelection} onRemove={eraseSymbol}
                  onChange={symbols => setConfiguration(current => ({ ...current, keyring: { ...current.keyring, symbols } }))} /> : <>
                  <div className={styles.textInput}>
                    <input type="text" value={activeText} maxLength={textLimit(face)} aria-labelledby="keyring-tool-title"
                      placeholder="Il tuo nome, un’idea…" onChange={event => changeText(event.target.value)}
                      aria-invalid={invalidFaces.includes(face) || undefined} aria-describedby={invalidFaces.includes(face) ? "keyring-text-limit" : undefined} />
                    <span>{activeText.length}/{textLimit(face)}</span>
                  </div>
                  {hasLogotype && <p className={styles.keyringSymbolHint}>Se aggiungi una scritta, il logotipo torna alla misura Grande.</p>}
                  <div className={styles.keyringLetterOptions}>
                    <label>Rilievo<select value={activeRelief} disabled={face === "back"} onChange={event => changeRelief(event.target.value as KeyringRelief)}>
                      {face === "back" ? <option value="flat">Al piatto</option>
                        : keyringReliefs.map(value => <option key={value} value={value}>{keyringReliefNames[value]}</option>)}
                    </select></label>
                    <label>Carattere<select value={activeLettering.font ?? defaultKeyringLettering.font} disabled={activeRelief === "raised"}
                      onChange={event => changeLettering(face, { font: event.target.value as KeyringFont })}>
                      {activeRelief === "raised" ? <option value="helvetica">{keyringRaisedFontName}</option> : keyringFonts.map(value =>
                        <option key={value} value={value}>{keyringFontNames[value]}</option>)}
                    </select></label>
                    <label>Orientamento<select value={activeLettering.orientation} onChange={event => changeLettering(face, { orientation: event.target.value as KeyringTextOrientation })}>
                      {keyringTextOrientations.map(value => <option key={value} value={value}>{keyringTextOrientationNames[value]}</option>)}
                    </select></label>
                    <label>Grandezza<select value={activeLettering.size} disabled={availableSizes.length === 1}
                      onChange={event => changeLettering(face, { size: event.target.value as KeyringTextSize })}>
                      {availableSizes.map(value => <option key={value} value={value}>{keyringTextSizeNames[value]}</option>)}
                    </select></label>
                  </div>
                </>}
              </section>}
            </div>
            {!isDisk && invalidFaces.length > 0 && <p id="keyring-text-limit" className={styles.keyringTextLimit} role="status">{invalidFaces.map(side =>
              `${side === "front" ? "Fronte" : "Retro"} · massimo ${textLimit(side)} caratteri`).join(" · ")}</p>}
            {unplacedSymbols && <p className={styles.keyringTextLimit} role="status">
              Spazio insufficiente per i simboli {symbolLayout.flatMap((symbol, index) => symbol ? [] : [index + 1]).join(", ")}.
              Cambia modalità, riduci i simboli o sposta la scritta.
            </p>}
            <div className={styles.viewerTools}><span><MoveHorizontal size={16} />{toolHint}</span><div>{isDisk && <button type="button" onClick={() => setRecordPlaying(current => !current)} aria-label={recordPlaying ? "Metti in pausa la rotazione dell’anteprima" : "Riprendi la rotazione dell’anteprima"}>{recordPlaying ? <Pause size={16} /> : <Play size={16} />}</button>}<button type="button" onClick={() => setViewReset(value => value + 1)} aria-label="Ripristina la vista 3D"><RotateCcw size={16} /></button></div></div>
            <div className={styles.viewerCaption}>{isDisk && <span>Anteprima dimostrativa</span>}<span>Designed by Evolve ↗</span></div>
          </div>

          <div className={styles.configPanel}>
            <fieldset className={styles.controlGroup}><legend>{isDisk ? "Trova i tuoi colori" : "Abbinamenti"}</legend>
              {isDisk && colorPicker}
              <div className={styles.presets}>{isDisk && <span>Abbinamenti</span>}<div>{presets.map(preset => <button type="button" key={preset.name} aria-pressed={configuration.primary === preset.primary && configuration.secondary === preset.secondary} onClick={() => setConfiguration(current => ({ ...current, primary: preset.primary, secondary: preset.secondary }))}><i style={swatchStyle(preset.primary)} /><i style={swatchStyle(preset.secondary)} />{preset.name}</button>)}</div></div>
            </fieldset>
            {!isDisk && <>
              <fieldset id="offerta-e-linker" className={styles.linkerOffers}>
                <legend>Quanti portachiavi vuoi?</legend>
                <div className={styles.linkerOfferGrid}>
                  {([1, ...linkerBundleSizes] as const).map(size => {
                    const kind = linkerOfferKind(size);
                    const selected = linkerCount === size;
                    return <button key={kind} type="button" aria-pressed={selected} onClick={() => setLinkerOffer(kind)}>
                      <LinkerBundleArtwork size={size} primary={configuration.primary} secondary={configuration.secondary} />
                      <span>{size === 1 ? "1 portachiavi" : `${size} portachiavi`}</span>
                      {selected && <Check size={14} aria-hidden="true" />}
                    </button>;
                  })}
                </div>
                {linkerCount > 1 && <p className={styles.help}>Forma, colori e scritte si applicano a tutto il bundle.</p>}
              </fieldset>
              <div className={styles.controlGroup}>
                {canAttachLogo ? <>
                  <input ref={inputRef} className={styles.fileInput} tabIndex={-1} type="file" accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg" onChange={uploadLogo} aria-label="Carica il logo per il portachiavi" />
                  <button type="button" className={styles.uploadButton} onClick={() => inputRef.current?.click()} disabled={uploading}>
                    <Upload size={17} />{uploading ? "Leggo il logo…" : orderLogo ? "Cambia logo" : "Aggiungi il tuo logo"}<Plus size={16} />
                  </button>
                  <p className={styles.help}>SVG, PNG o JPG · max 2 MB. Il nostro team riceverà il logo con l’ordine.</p>
                  {orderLogo && <div className={styles.uploadedLogo}><Check size={16} /><span>{orderLogo.name}</span>
                    <button type="button" onClick={() => { uploadSequence.current++; setUploading(false); setLogoAttachment(null); setUploadError(""); }}
                      aria-label="Rimuovi il logo"><X size={15} /></button></div>}
                  {uploadError && <p className={styles.error} role="alert">{uploadError}</p>}
                </> : <p className={styles.logoBundleNotice}>
                  Prendi il <strong>bundle da {LINKER_LOGO_MIN_BUNDLE_SIZE} in su</strong> per caricare il tuo logo e avere un design su misura.{" "}
                  <a href="#design-su-misura">Scopri come <ArrowUpRight size={13} aria-hidden="true" /></a>
                </p>}
              </div>
            </>}
            {sceneError && <p className={styles.error} role="status">{sceneError}</p>}
            <div className={styles.configurationSummary} aria-live="polite" aria-atomic="true"><span>IL TUO {product.toUpperCase()}</span><p>{colorName(configuration.primary)} <b>+</b> {colorName(configuration.secondary)}{!isDisk && <> · {keyringDesignLabels(configuration.shape, configuration.text.trim(), { ...configuration.keyring, symbols: placedSymbols }).join(" · ")}</>}</p></div>
            {isDisk && <fieldset id="offerta-edisk" className={styles.offerPicker}><legend>Da dove vuoi iniziare?</legend><div><button type="button" aria-pressed={diskOffer === "device"} onClick={() => setDiskOffer("device")}><span>Solo e-disk</span><small>Il giradischi nei tuoi colori</small>{diskOffer === "device" && <Check size={14} />}</button><button type="button" aria-pressed={diskOffer === "bundle"} onClick={() => setDiskOffer("bundle")}><span>Il bundle</span><small>e-disk + 3 dischi personalizzabili</small>{diskOffer === "bundle" && <Check size={14} />}</button></div></fieldset>}
            {isDisk && diskOffer === "bundle" && <BundleDiscFields discs={bundleDiscs} onChange={setBundleDiscs} />}
            {isDisk ? <ConfiguredPurchase key={diskOffer} kind={diskOffer === "bundle" ? "e-disk-bundle" : "e-disk"} buttonClass={styles.requestButton}
              disabled={diskOffer === "bundle" && bundleDiscs.some(disc => !disc.title.trim())}
              prepare={() => ({
                color: configuration.primary,
                details: diskOffer === "bundle" ? {
                  kind: "e-disk-bundle",
                  secondaryColor: configuration.secondary,
                  discs: bundleDiscs.map(disc => ({
                    color: disc.color,
                    title: disc.title.trim(),
                    dedication: disc.dedication.trim() || undefined,
                    trackUrl: disc.trackUrl.trim() || undefined,
                  })),
                } : { kind: "e-disk", secondaryColor: configuration.secondary },
              })} /> :
              linkerOffer && <ConfiguredPurchase key={linkerOffer} kind={linkerOffer} buttonClass={styles.requestButton} saveIdeaClass={styles.downloadButton}
                disabled={(canAttachLogo && uploading) || invalidFaces.length > 0 || unplacedSymbols}
                prepare={() => ({
                  color: configuration.primary,
                  inscription: frontText.trim() || undefined,
                  logoAsset: orderLogo,
                  details: { kind: linkerOffer, secondaryColor: configuration.secondary, shape: configuration.shape,
                    hole: configuration.keyring.hole,
                    ...(placedSymbols.length > 0 && { symbols: placedSymbols }),
                    front: frontText.trim() ? configuration.keyring.front : undefined,
                    back: configuration.keyring.back.text.trim()
                      ? { ...configuration.keyring.back, relief: "flat", text: configuration.keyring.back.text.trim() } : undefined },
                })} />}
            {isDisk && <button type="button" onClick={download} className={styles.downloadButton}><Download size={15} /> Salva la tua configurazione</button>}
            {!isDisk && <Link href="/contact" prefetch={false} className={styles.downloadButton}>Vuoi qualcosa che non trovi qui? Parliamone. <ArrowUpRight size={15} /></Link>}
            {!isDisk && <ShopPurchaseInformation product />}
          </div>
        </div>
      </section>

      {!isDisk && <section id="design-su-misura" className={styles.linkerBespoke} aria-labelledby="linker-bespoke-title">
        <div className={styles.linkerBespokeCopy}>
          <h2 id="linker-bespoke-title">Affidati<span>.</span></h2>
          <p>Dal <strong>bundle da {LINKER_LOGO_MIN_BUNDLE_SIZE} portachiavi</strong>, un designer specializzato Evolve rielabora il logo che hai caricato per valorizzarlo nella stampa 3D. Il disegno può dare forma a tutto il portachiavi.</p>
          <p>Dopo il pagamento riceverai una proposta in <strong>I tuoi progetti</strong>. Puoi approvarla o chiedere fino a <strong>due correzioni</strong>. La produzione parte dopo la tua approvazione.</p>
        </div>
        <Image className={styles.linkerBespokeImage} src="/shop/e-linker-design-su-misura-schizzo.webp"
          alt="Due e-linker su misura, uno a forma di pneumatico nero e uno a forma di racchetta viola, accanto ai rispettivi bozzetti"
          width={1536} height={1024} sizes="(max-width: 860px) 90vw, (max-width: 1600px) 42vw, 700px" />
      </section>}

      <section className={styles.resources} aria-labelledby="resources-title">
        <div className={styles.resourceCopy}>
          <h2 id="resources-title">{isDisk ? <>L’oggetto è solo<br />l’inizio</> : "Condividiti"}<span>.</span></h2>
          {isDisk && <p>Dietro ogni disco c’è la tua collezione. Apri l’app, organizza i brani e scopri come dare vita al tuo e-disk.</p>}
        </div>
        <div className={styles.resourceLinks}>
          {isDisk && <Link href="/shop/e-disk/app"><Smartphone size={26} /><div><span>La tua collezione, online</span><h3>App e-disk</h3><p>Dischi, brani e giradischi. Tutto in un posto.</p></div><ArrowUpRight size={25} /></Link>}
          <Link href={`/shop/${product}/documentazione`}>
            <BookOpen size={26} />
            <div><span>Da dove si comincia?</span><h3>Dentro {product}</h3>
              <p>{isDisk ? "Primi passi, NFC e collegamenti." : "Come configurare e-linker in pochi secondi"}</p>
            </div>
            <ArrowUpRight size={25} />
          </Link>
        </div>
      </section>

      <ProductEnd>
        <section className={styles.faq} aria-labelledby={isDisk ? "faq-title" : undefined}
          aria-label={isDisk ? undefined : "Domande frequenti su e-linker"}>
          {isDisk && <div><h2 id="faq-title">Bella domanda<span>.</span></h2></div>}
          <div>
            {info.faq.map(item => <details key={item.question}>
              <summary>{item.question}<Plus size={20} aria-hidden="true" /></summary>
              <div className={styles.faqAnswer}>
                <p>
                  {item.answer}
                  {"link" in item && <> <Link href={item.link.href}>{item.link.label}</Link></>}
                </p>
              </div>
            </details>)}
          </div>
        </section>

        {!isDisk && <LinkerColorCarousel onChoose={chooseColorPreset} />}
        <RelatedProducts current={product} />
      </ProductEnd>
      {!isDisk && showBackToTop && <button type="button" className={styles.backToTop} aria-label="Torna all’inizio della pagina" title="Torna su" onClick={() => {
        titleRef.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }}><ArrowUp size={18} aria-hidden="true" /></button>}
    </main>
  );
}
