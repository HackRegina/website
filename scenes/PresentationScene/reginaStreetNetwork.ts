// Central Regina from OpenStreetMap, saved so the slides never wait on venue wifi for a map.
// Each street is a flat [x, y, x, y, …] line running from one intersection to the next.
import reginaStreets from '@/data/reginaStreets.json';

export interface Point {
  x: number;
  y: number;
}

export interface Exit {
  points: Point[];
  isMainStreet: boolean;
}

export const MAP_WIDTH = reginaStreets.width;
export const MAP_HEIGHT = reginaStreets.height;
export const MAIN_STREETS = reginaStreets.mainStreets.map(toPoints);
export const SIDE_STREETS = reginaStreets.sideStreets.map(toPoints);
export const WATER = reginaStreets.water.map(toPoints);

const exitsByIntersection = new Map<string, Exit[]>();
for (const street of MAIN_STREETS) connectStreet(street, true);
for (const street of SIDE_STREETS) connectStreet(street, false);

export const MAIN_EXITS = [...exitsByIntersection.values()]
  .flat()
  .filter((exit) => exit.isMainStreet);

const [downtownX, downtownY] = reginaStreets.downtown;
export const DOWNTOWN_EXITS = [...MAIN_EXITS]
  .sort(
    ({ points: [a] }, { points: [b] }) =>
      Math.hypot(a.x - downtownX, a.y - downtownY) - Math.hypot(b.x - downtownX, b.y - downtownY),
  )
  .slice(0, 28);

export function exitsFrom({ x, y }: Point): Exit[] {
  return exitsByIntersection.get(`${x},${y}`) ?? [];
}

function connectStreet(street: Point[], isMainStreet: boolean) {
  for (const points of [street, [...street].reverse()]) {
    const intersection = `${points[0].x},${points[0].y}`;
    const exits = exitsByIntersection.get(intersection) ?? [];
    exits.push({ points, isMainStreet });
    exitsByIntersection.set(intersection, exits);
  }
}

function toPoints(line: number[]): Point[] {
  return Array.from({ length: line.length / 2 }, (_, index) => ({
    x: line[index * 2],
    y: line[index * 2 + 1],
  }));
}
