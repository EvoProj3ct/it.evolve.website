import type { RefObject } from "react";
import styles from "./GhostMazeHero.module.css";
import { advanceMazeMover, distancesFrom, mazeMoverPoint, type MazeMover, type Point } from "./ghost-maze-motion";

type ChristmasLayout = {
  nodes: Point[];
  neighbors: number[][];
  start: number;
  prison: number;
};

type ChristmasPrison = { node: number; entrance: number };

type Santa = MazeMover & {
  phase: "chase" | "returning" | "resting";
  phaseStarted: number;
  immuneUntil: number;
  nextCatch: number;
  puff: { at: Point; started: number } | null;
};

type ChaseGhost = MazeMover & { phase: string; immuneUntil: number };
type TrailPoint = Point & { direction: Point };
type Train = [TrailPoint, TrailPoint, TrailPoint];

const INK = "#26382D";
const RED = "#CD493F";
const PINE = "#3B6C50";
const SNOW = "#FCFDFB";
const GOLD = "#E9B655";
const SLEIGH_OFFSET = 34;

export function christmasMazePrison(nodes: Point[], visible: boolean[], cols: number): ChristmasPrison | null {
  // Reserve a bottom-row cell with one entrance, so the maze draws the alcove walls itself.
  let prison: ChristmasPrison | null = null;
  let closest = Infinity;
  for (let node = cols; node < nodes.length; node++) {
    const entrance = node - cols;
    if (!visible[node] || !visible[entrance] || visible[node + cols]) continue;
    const distance = Math.abs(nodes[node].x - 72);
    if (distance < closest) {
      closest = distance;
      prison = { node, entrance };
    }
  }
  return prison;
}

export function christmasMazeLayout(nodes: Point[], allNeighbors: number[][], safeNodes: number[], ghostHome: number, prison: number, width: number): ChristmasLayout | null {
  const ghostsHouse = new Set([ghostHome - 1, ghostHome, ghostHome + 1]);
  const neighbors = allNeighbors.map((links, index) => ghostsHouse.has(index) ? [] : links.filter(link => !ghostsHouse.has(link)));
  const connected = distancesFrom(neighbors, prison);
  const starts = safeNodes.filter(node => connected[node] > 0 && Number.isFinite(connected[node]));
  if (!starts.length) return null;
  const distanceToCorner = (node: number) => (nodes[node].x - Math.min(96, width * 0.15)) ** 2 + (nodes[node].y - 112) ** 2;
  const start = starts.reduce((best, node) => distanceToCorner(node) < distanceToCorner(best) ? node : best);
  return { nodes, neighbors, start, prison };
}

export function createSanta(layout: ChristmasLayout): Santa {
  const { start, nodes, neighbors } = layout;
  const from = nodes[start];
  const exits = neighbors[start];
  const next = exits.find(node => nodes[node].x > from.x) ?? exits.find(node => nodes[node].y > from.y) ?? exits[0];
  const length = Math.hypot(nodes[next].x - from.x, nodes[next].y - from.y);
  return {
    at: start, next, previous: start, t: SLEIGH_OFFSET / length,
    phase: "chase", phaseStarted: 0, immuneUntil: 0, nextCatch: 0.7, puff: null,
  };
}

function trainPosition(santa: Santa, nodes: Point[], stretch = 1): Train {
  const from = nodes[santa.at];
  const previous = nodes[santa.previous] ?? from;
  const head = mazeMoverPoint(santa, nodes);
  const to = nodes[santa.next];
  const traveled = Math.hypot(head.x - from.x, head.y - from.y);
  const pastX = from.x - previous.x;
  const pastY = from.y - previous.y;
  const direction = santa.next === santa.at ? { x: pastX, y: pastY } : { x: to.x - from.x, y: to.y - from.y };

  const trail = (offset: number): TrailPoint => {
    if (offset > traveled) {
      const length = Math.hypot(pastX, pastY) || 1;
      const fraction = Math.min(1, (offset - traveled) / length);
      return { x: from.x - pastX * fraction, y: from.y - pastY * fraction, direction: { x: pastX, y: pastY } };
    }
    const fraction = traveled ? offset / traveled : 0;
    return {
      x: head.x + (from.x - head.x) * fraction, y: head.y + (from.y - head.y) * fraction,
      direction,
    };
  };
  return [trail(0), trail(14 * stretch), trail(SLEIGH_OFFSET * stretch)];
}

function transformPart({ x, y, direction }: TrailPoint) {
  const facing = direction.x < 0 ? "scale(-1 1)" : direction.y ? `rotate(${direction.y > 0 ? 90 : -90})` : "";
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${facing}`.trim();
}

function reinPath(train: Train, turn: Point, stretch = 1) {
  const [lead, , sleigh] = train;
  const traveled = Math.hypot(lead.x - turn.x, lead.y - turn.y);
  // The sleigh is still in the previous corridor until the lead has cleared the turn.
  const corner = traveled > 0 && traveled < SLEIGH_OFFSET * stretch ? ` L${turn.x} ${turn.y}` : "";
  return `M${lead.x} ${lead.y}${corner} L${sleigh.x} ${sleigh.y}`;
}

export type ChristmasElements = {
  train: SVGGElement | null;
  lead: SVGGElement | null;
  second: SVGGElement | null;
  sleigh: SVGGElement | null;
  reins: SVGPathElement | null;
  puff: SVGGElement | null;
};

export function paintSanta(
  santa: Santa, layout: ChristmasLayout, elements: ChristmasElements, ghosts: ChaseGhost[],
  pointer: Point | null, delta: number, elapsed: number, puffGhost: (index: number) => void,
) {
  const { nodes, neighbors, prison } = layout;
  if (santa.phase === "resting" && elapsed - santa.phaseStarted > 3) {
    santa.phase = "chase";
    santa.immuneUntil = elapsed + 1;
    santa.nextCatch = elapsed + 0.6;
  }

  const returning = santa.phase === "returning";
  if (santa.phase !== "resting") {
    advanceMazeMover(santa, nodes, (returning ? 285 : 194) * delta, () => {
      if (returning && santa.at === prison) return santa.at;
      const options = neighbors[santa.at];
      if (!options.length) return santa.at;
      let destination = prison;
      if (!returning) {
        const fromSanta = distancesFrom(neighbors, santa.at);
        let closest = Infinity;
        destination = -1;
        for (const ghost of ghosts) {
          if (ghost.phase !== "chase" || elapsed < ghost.immuneUntil) continue;
          const target = ghost.at === santa.at || ghost.t >= 0.4 ? ghost.next : ghost.at;
          if (fromSanta[target] > 0 && fromSanta[target] < closest) {
            closest = fromSanta[target];
            destination = target;
          }
        }
      }
      if (destination === -1) return options.find(node => node !== santa.previous) ?? options[0];
      const distance = distancesFrom(neighbors, destination);
      return options.reduce((best, node) => distance[node] < distance[best] ? node : best, options[0]);
    });
  }

  const stretch = santa.at === prison ? santa.t : returning && santa.next === prison ? 1 - santa.t : 1;
  const spacing = 0.45 + stretch * 0.55;
  const train = trainPosition(santa, nodes, spacing);
  if (santa.phase === "chase") {
    const touched = pointer && elapsed >= santa.immuneUntil
      && train.find(point => Math.hypot(point.x - pointer.x, point.y - pointer.y) < 14);
    if (touched) {
      santa.phase = "returning";
      santa.puff = { at: touched, started: elapsed };
    } else if (elapsed >= santa.nextCatch) {
      const caught = ghosts.findIndex(ghost => {
        if (ghost.phase !== "chase" || elapsed < ghost.immuneUntil) return false;
        const point = mazeMoverPoint(ghost, nodes);
        return Math.hypot(point.x - train[0].x, point.y - train[0].y) < 12;
      });
      if (caught !== -1) {
        puffGhost(caught);
        santa.nextCatch = elapsed + 1.35;
      }
    }
  }
  if (santa.phase === "returning" && santa.at === prison && santa.next === prison) {
    santa.phase = "resting";
    santa.phaseStarted = elapsed;
  }

  const scale = `scale(${0.55 + stretch * 0.45})`;
  elements.train?.toggleAttribute("data-spuffed", santa.phase !== "chase");
  elements.train?.setAttribute("transform", `translate(0 ${6 * (1 - stretch)})`);
  elements.lead?.setAttribute("transform", `${transformPart(train[0])} ${scale}`);
  elements.second?.setAttribute("transform", `${transformPart(train[1])} ${scale}`);
  elements.sleigh?.setAttribute("transform", `${transformPart(train[2])} ${scale}`);
  elements.reins?.setAttribute("d", reinPath(train, nodes[santa.at], spacing));

  if (santa.puff) {
    const spread = (elapsed - santa.puff.started) / 0.42;
    if (spread >= 1) {
      santa.puff = null;
      elements.puff?.setAttribute("opacity", "0");
    } else {
      const { x, y } = santa.puff.at;
      elements.puff?.setAttribute("opacity", (1 - spread).toFixed(2));
      elements.puff?.setAttribute("transform", `translate(${x} ${y}) scale(${0.65 + spread * 1.25})`);
    }
  }
}

function Reindeer({ leader = false }: { leader?: boolean }) {
  return <>
    <path d="M-7 0H-5M-4 3l-2 2m4-2v3m5-4 2 3" fill="none" stroke={INK} strokeWidth="1.25" strokeLinecap="round" />
    <path d="M-5-2h6l2-3h4v5L4 2H1v2h-6Z" fill="#A56343" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
    <path d="M3-5v-4L0-11m3 3 3-2m0 5v-4l2-2" fill="none" stroke="#5A3929" strokeWidth="1.2" strokeLinecap="round" />
    <path d="m1-2 2 4" fill="none" stroke={PINE} strokeWidth="1.8" />
    <circle cx="5.1" cy="-3.1" r="0.7" fill={INK} />
    <circle cx="7" cy="-1.6" r="1.6" fill={leader ? "#F05242" : INK} />
  </>;
}

export function GhostMazeChristmas({ layout, elements }: { layout: ChristmasLayout; elements: RefObject<ChristmasElements> }) {
  const start = trainPosition(createSanta(layout), layout.nodes);

  return <g>
    <g ref={node => { elements.current.train = node; }} className={styles.christmasTrain}>
      <path ref={node => { elements.current.reins = node; }} d={reinPath(start, layout.nodes[layout.start])} fill="none" stroke="#936544" strokeWidth="1.1" />
      <g ref={node => { elements.current.sleigh = node; }} transform={transformPart(start[2])}>
        <path d="M-12 6h19q3 0 4-2M-8 3l1 3M5 3l1 3" fill="none" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" />
        <path d="m-11 0-1-3 5-2 3 5Z" fill={PINE} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-3-4H3l2 5h-9Z" fill={RED} stroke={INK} strokeWidth="1" />
        <path d="M-4-7h9v3L2-1l-4-2Z" fill={SNOW} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-4-8l1-3 5-2 2 5Z" fill={RED} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-4-8H4" stroke={SNOW} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="-3.5" cy="-11" r="1.5" fill={SNOW} />
        <circle cx="3.5" cy="-6" r="1.2" fill="#EAB293" />
        <path d="M-12 0h19l4-3v3L7 4h-17Z" fill={RED} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-9 2h13" stroke={GOLD} strokeWidth="1" strokeLinecap="round" />
      </g>
      <g ref={node => { elements.current.second = node; }} transform={transformPart(start[1])}><Reindeer /></g>
      <g ref={node => { elements.current.lead = node; }} transform={transformPart(start[0])}><Reindeer leader /></g>
    </g>
    <g ref={node => { elements.current.puff = node; }} opacity="0" fill="none" strokeLinecap="round">
      <circle r="9" stroke={SNOW} strokeWidth="4" />
      <path d="M-15-4l3 1M-10-12l2 3M2-16v3M13-9l-3 2M15 5l-3-1M7 14l-2-3M-8 14l2-3M-15 7l3-1" stroke={GOLD} strokeWidth="1.7" />
    </g>
  </g>;
}

export function GhostMazeChristmasGate({ prison, corridorHalfWidth }: { prison: Point; corridorHalfWidth: number }) {
  return <g className={styles.christmasGate} transform={`translate(${prison.x} ${prison.y - corridorHalfWidth - 4})`}>
    <path d={`M${-corridorHalfWidth} 0H${corridorHalfWidth}M-8-4v8m5-8v8m6-8v8m5-8v8`} />
  </g>;
}

export function GhostMazeChristmasHat() {
  return <svg className={styles.christmasHat} viewBox="0 0 36 28" aria-hidden="true" focusable="false">
    <path d="M5 21c1-8 4-16 11-18 6-2 12 1 16 8-4-2-7-2-9-1 1 4 2 8 4 11Z" fill={RED} stroke="#98352D" strokeWidth="1.35" strokeLinejoin="round" />
    <path d="M7 25h18a3 3 0 0 0 0-6H7a3 3 0 1 0 0 6Z" fill={SNOW} stroke="#C8D6CA" strokeWidth="1.35" />
    <circle cx="31" cy="11" r="3.5" fill={SNOW} stroke="#C8D6CA" strokeWidth="1.35" />
  </svg>;
}
