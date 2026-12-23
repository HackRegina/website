import { useEffect, useRef } from 'react';
import {
  DOWNTOWN_EXITS,
  type Exit,
  exitsFrom,
  MAIN_EXITS,
  MAIN_STREETS,
  MAP_HEIGHT,
  MAP_WIDTH,
  type Point,
  SIDE_STREETS,
  WATER,
} from '../reginaStreetNetwork';

interface Light extends Point {
  route: Point[];
  heading: Point;
  trail: (Point & { age: number })[];
  speed: number;
  color: string;
  secondsLeft: number;
}

const LIGHT_COUNT = 60;
const TRAIL_SECONDS = 1.6;
const LIGHT_COLORS = ['#d6757e', '#cb4e5a', '#ffd9c2', '#749ed8'];

export const StreetMapBackdrop = ({ step }: { step: number }) => {
  const streetsRef = useRef<HTMLCanvasElement>(null);
  const lightsCanvasRef = useRef<HTMLCanvasElement>(null);
  const lightsRef = useRef<Light[]>([]);

  useEffect(() => {
    const streets = streetsRef.current?.getContext('2d');
    const lights = lightsCanvasRef.current?.getContext('2d');
    if (!streets || !lights) return;

    const observer = new ResizeObserver(() => {
      coverScreenWithMap(streets);
      coverScreenWithMap(lights);
      drawStreets(streets);
    });
    observer.observe(streets.canvas);

    let frame = 0;
    let previousTime = performance.now();
    const animate = (time: number) => {
      // A tab returning from the background reports a huge gap, which would fling every light.
      const seconds = Math.min((time - previousTime) / 1000, 1 / 20);
      previousTime = time;
      lightsRef.current = lightsRef.current.filter((light) => driveLight(light, seconds));
      while (lightsRef.current.length < LIGHT_COUNT) {
        lightsRef.current.push(
          startLight(MAIN_EXITS[Math.floor(Math.random() * MAIN_EXITS.length)], {
            speed: 90 + Math.random() * 90,
            secondsLeft: 15 + Math.random() * 30,
          }),
        );
      }
      drawLights(lights, lightsRef.current);
      frame = requestAnimationFrame(animate);
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame = requestAnimationFrame(animate);
    }

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (step === 0) return;
    for (const exit of DOWNTOWN_EXITS) {
      lightsRef.current.push(
        startLight(exit, { speed: 330 + Math.random() * 170, secondsLeft: 3 + Math.random() * 2 }),
      );
    }
  }, [step]);

  return (
    <div className="absolute inset-0">
      <canvas ref={streetsRef} className="absolute inset-0 size-full" />
      <canvas ref={lightsCanvasRef} className="absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_42%_at_center,hsl(214_54%_5%/0.92)_35%,transparent)]" />
      <p className="absolute bottom-[1vw] left-[1.2vw] text-[0.8vw] text-white/50">
        Map © OpenStreetMap contributors
      </p>
    </div>
  );
};

function startLight(
  { points: [start, ...route] }: Exit,
  { speed, secondsLeft }: Pick<Light, 'speed' | 'secondsLeft'>,
): Light {
  return {
    ...start,
    route,
    heading: { x: 0, y: 0 },
    trail: [],
    speed,
    color: LIGHT_COLORS[Math.floor(Math.random() * LIGHT_COLORS.length)],
    secondsLeft,
  };
}

/** Moves a light along its street and reports whether any of it is still visible. */
function driveLight(light: Light, seconds: number): boolean {
  light.secondsLeft -= seconds;
  for (const point of light.trail) point.age += seconds;
  while (light.trail.length > 0 && light.trail[0].age > TRAIL_SECONDS) light.trail.shift();
  if (light.secondsLeft <= 0) return light.trail.length > 0;

  let distanceLeft = light.speed * seconds;
  while (distanceLeft > 0) {
    if (light.route.length === 0) {
      const exit = chooseExit(light);
      if (!exit) {
        light.secondsLeft = 0;
        break;
      }
      light.route = exit.points.slice(1);
    }
    const [next] = light.route;
    const distance = Math.hypot(next.x - light.x, next.y - light.y);
    if (distance > 0) {
      light.heading = { x: (next.x - light.x) / distance, y: (next.y - light.y) / distance };
    }
    if (distance > distanceLeft) {
      light.x += light.heading.x * distanceLeft;
      light.y += light.heading.y * distanceLeft;
    } else {
      light.x = next.x;
      light.y = next.y;
      light.route.shift();
    }
    light.trail.push({ x: light.x, y: light.y, age: 0 });
    distanceLeft -= distance;
  }
  return true;
}

/** Mostly carries on straight along main streets, sometimes turns, and never doubles back. */
function chooseExit(light: Light): Exit | undefined {
  const options = exitsFrom(light).map((exit) => {
    const [from, to] = exit.points;
    const straightness =
      ((to.x - from.x) * light.heading.x + (to.y - from.y) * light.heading.y) /
      (Math.hypot(to.x - from.x, to.y - from.y) || 1);
    const appeal = Math.max(straightness + 0.5, 0) ** 2 * (exit.isMainStreet ? 5 : 1);
    return { exit, appeal };
  });
  let pick = Math.random() * options.reduce((total, { appeal }) => total + appeal, 0);
  return options.find(({ appeal }) => {
    pick -= appeal;
    return appeal > 0 && pick <= 0;
  })?.exit;
}

function coverScreenWithMap(context: CanvasRenderingContext2D) {
  const { canvas } = context;
  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * pixelRatio;
  canvas.height = canvas.clientHeight * pixelRatio;
  const scale = Math.max(canvas.width / MAP_WIDTH, canvas.height / MAP_HEIGHT);
  context.setTransform(
    scale,
    0,
    0,
    scale,
    (canvas.width - MAP_WIDTH * scale) / 2,
    (canvas.height - MAP_HEIGHT * scale) / 2,
  );
}

function drawStreets(context: CanvasRenderingContext2D) {
  context.fillStyle = '#12304f';
  context.beginPath();
  for (const shore of WATER) traceLine(context, shore);
  context.fill('evenodd');

  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.strokeStyle = '#1e334d';
  context.lineWidth = 2;
  context.beginPath();
  for (const street of SIDE_STREETS) traceLine(context, street);
  context.stroke();

  context.strokeStyle = '#34506f';
  context.lineWidth = 4;
  context.beginPath();
  for (const street of MAIN_STREETS) traceLine(context, street);
  context.stroke();
}

function traceLine(context: CanvasRenderingContext2D, [start, ...rest]: Point[]) {
  context.moveTo(start.x, start.y);
  for (const point of rest) context.lineTo(point.x, point.y);
}

function drawLights(context: CanvasRenderingContext2D, lights: Light[]) {
  context.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  context.globalCompositeOperation = 'lighter';
  // Round ends would overlap at every step and add up to white, hiding the colour.
  context.lineCap = 'butt';
  for (const { trail, color } of lights) {
    context.strokeStyle = color;
    context.fillStyle = color;
    for (const [index, point] of trail.entries()) {
      if (index === 0) continue;
      const previous = trail[index - 1];
      const brightness = 1 - point.age / TRAIL_SECONDS;
      context.globalAlpha = brightness ** 2;
      context.lineWidth = 2 + brightness * 5;
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    }
    const head = trail.at(-1);
    if (!head) continue;
    const brightness = 1 - head.age / TRAIL_SECONDS;
    for (const [radius, alpha] of [
      [22, 0.12],
      [12, 0.25],
      [5, 1],
    ]) {
      context.globalAlpha = alpha * brightness;
      context.beginPath();
      context.arc(head.x, head.y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }
}
