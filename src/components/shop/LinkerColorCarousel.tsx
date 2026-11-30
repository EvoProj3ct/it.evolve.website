"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductMark } from "./ProductMark";
import { colorName, LINKER_PRESETS } from "./products";
import styles from "./Shop.module.css";

type ColorPreset = (typeof LINKER_PRESETS)[number];

export function LinkerColorCarousel({ onChoose }: { onChoose: (preset: ColorPreset) => void }) {
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const updateButtons = () => {
      setCanGoBack(list.scrollLeft > 2);
      setCanGoForward(list.scrollLeft < list.scrollWidth - list.clientWidth - 2);
    };
    updateButtons();
    const resize = new ResizeObserver(updateButtons);
    resize.observe(list);
    list.addEventListener("scroll", updateButtons, { passive: true });
    return () => {
      resize.disconnect();
      list.removeEventListener("scroll", updateButtons);
    };
  }, []);

  function move(direction: -1 | 1) {
    const list = track.current;
    if (!list) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * list.clientWidth * .8, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return <section className={styles.linkerColorStrip} aria-label="Abbinamenti e-linker">
    <div className={styles.linkerColorCarousel}>
      <button type="button" className={styles.linkerColorArrow} aria-controls={trackId} aria-label="Mostra gli abbinamenti precedenti"
        onClick={() => move(-1)} disabled={!canGoBack}><ChevronLeft size={17} aria-hidden="true" /></button>
      <ul id={trackId} ref={track} className={styles.linkerColorTrack}>
        {LINKER_PRESETS.map(preset => <li key={preset.name}>
          <a href="#configura" aria-label={`${preset.name}, ${colorName(preset.primary)} e ${colorName(preset.secondary)}`}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onChoose(preset);
            }}>
            <span className={styles.linkerColorArt} style={{ "--variant-color": preset.primary } as CSSProperties}>
              <ProductMark product="e-linker" primary={preset.primary} secondary={preset.secondary} />
            </span>
            <span>{preset.name}</span>
          </a>
        </li>)}
      </ul>
      <button type="button" className={styles.linkerColorArrow} aria-controls={trackId} aria-label="Mostra gli abbinamenti successivi"
        onClick={() => move(1)} disabled={!canGoForward}><ChevronRight size={17} aria-hidden="true" /></button>
    </div>
  </section>;
}
