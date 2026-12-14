export type Point = { x: number; y: number };

export type MazeMover = {
  at: number;
  next: number;
  previous: number;
  t: number;
};

export function distancesFrom(neighbors: number[][], target: number) {
  const distances = Array(neighbors.length).fill(Infinity) as number[];
  const queue = [target];
  distances[target] = 0;
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    for (const neighbor of neighbors[current]) {
      if (distances[neighbor] !== Infinity) continue;
      distances[neighbor] = distances[current] + 1;
      queue.push(neighbor);
    }
  }
  return distances;
}

export function advanceMazeMover(mover: MazeMover, nodes: Point[], remaining: number, chooseNext: () => number) {
  while (remaining > 0) {
    if (mover.next === mover.at) mover.next = chooseNext();
    const from = nodes[mover.at];
    const to = nodes[mover.next];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (!length) break;
    const distanceLeft = (1 - mover.t) * length;
    if (remaining < distanceLeft) {
      mover.t += remaining / length;
      break;
    }
    remaining -= distanceLeft;
    mover.previous = mover.at;
    mover.at = mover.next;
    mover.next = mover.at;
    mover.t = 0;
  }
}

export function mazeMoverPoint(mover: MazeMover, nodes: Point[]): Point {
  const from = nodes[mover.at];
  const to = nodes[mover.next];
  return { x: from.x + (to.x - from.x) * mover.t, y: from.y + (to.y - from.y) * mover.t };
}
