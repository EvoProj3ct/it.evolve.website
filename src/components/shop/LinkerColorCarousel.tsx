"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ProductMark } from "./ProductMark";
import { colorName, LINKER_PRESETS } from "./products";
import styles from "./Shop.module.css";

type ColorPreset = (typeof LINKER_PRESETS)[number];
const speed = 38;
const motionPreference = "(prefers-reduced-motion: reduce)";
const wrap = (position: number, length: number) => length + ((position % length) + length) % length;

export function LinkerColorCarousel({ onChoose }: { onChoose: (preset: ColorPreset) => void }) {
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const period = useRef(0);
  const resumeAt = useRef(0);
  const [copies, setCopies] = useState(4);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const motion = window.matchMedia(motionPreference);
    const canHover = window.matchMedia("(hover: hover)");
    let visible = false;
    let frame = 0;
    let previousTime = 0;
    let position = list.scrollLeft;

    function measure() {
      if (!list) return;
      const first = list.children.item(0);
      const repeat = list.children.item(LINKER_PRESETS.length);
      if (!first || !repeat) return;
      const length = repeat.getBoundingClientRect().left - first.getBoundingClientRect().left;
      if (length <= 0) return;
      const needed = Math.max(4, Math.ceil(list.clientWidth / length) + 2);
      if (needed !== copies) {
        setCopies(needed);
        return;
      }
      if (period.current !== length) {
        const progress = period.current ? (list.scrollLeft % period.current) / period.current : 0;
        period.current = length;
        list.scrollLeft = length * (1 + progress);
        previousTime = 0;
      }
    }

    function advance(now: number) {
      if (!list) return;
      frame = requestAnimationFrame(advance);
      const length = period.current;
      if (!length || now < resumeAt.current || list.matches(":focus-within") || (canHover.matches && list.matches(":hover"))) {
        previousTime = 0;
        return;
      }
      const current = list.scrollLeft;
      if (!previousTime || Math.abs(current - position) > 1) position = current;
      const elapsed = previousTime ? Math.min(now - previousTime, 40) / 1000 : 0;
      previousTime = now;
      position = wrap(position + elapsed * speed, length);
      list.scrollLeft = position;
    }

    function syncPlayback() {
      cancelAnimationFrame(frame);
      previousTime = 0;
      if (visible && !paused && !motion.matches && !document.hidden) frame = requestAnimationFrame(advance);
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      syncPlayback();
    });
    observer.observe(list);
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      cancelAnimationFrame(frame);
    };
  }, [copies, paused]);

  function deferAutoplay() {
    resumeAt.current = performance.now() + 1700;
  }

  function move(direction: -1 | 1) {
    const list = track.current;
    if (!list || !period.current) return;
    deferAutoplay();
    const left = wrap(list.scrollLeft, period.current);
    if (Math.abs(list.scrollLeft - left) > 1) list.scrollLeft = left;
    list.scrollTo({ left: left + direction * period.current / LINKER_PRESETS.length,
      behavior: window.matchMedia(motionPreference).matches ? "auto" : "smooth" });
  }

  return <section className={styles.linkerColorStrip} aria-label="Abbinamenti e-linker">
    <ul id={trackId} ref={track} className={styles.linkerColorTrack}
      onPointerDown={deferAutoplay} onPointerUp={deferAutoplay} onPointerCancel={deferAutoplay} onWheel={deferAutoplay}>
      {Array.from({ length: copies }, (_, copy) => LINKER_PRESETS.map(preset =>
        <li key={`${copy}-${preset.name}`} aria-hidden={copy === 1 ? undefined : true}>
          <a href="#configura" aria-label={`${preset.name}, ${colorName(preset.primary)} e ${colorName(preset.secondary)}`}
            tabIndex={copy === 1 ? undefined : -1}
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
        </li>))}
    </ul>
    <div className={styles.linkerColorControls}>
      <button type="button" aria-controls={trackId} aria-label="Mostra gli abbinamenti precedenti"
        onClick={() => move(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>
      <button type="button" className={styles.linkerColorPlayback} aria-controls={trackId}
        aria-label={paused ? "Riprendi lo scorrimento degli abbinamenti" : "Metti in pausa lo scorrimento degli abbinamenti"}
        onClick={() => setPaused(current => !current)}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
      <button type="button" aria-controls={trackId} aria-label="Mostra gli abbinamenti successivi"
        onClick={() => move(1)}><ChevronRight size={17} aria-hidden="true" /></button>
    </div>
  </section>;
}
