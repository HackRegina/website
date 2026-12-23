import { useEffect, useRef } from 'react';

// Distances are in percent of the screen width, so the motion looks the same on any projector.
interface Hexagon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  color: string;
}

const HEXAGON_COUNT = 34;
const BRAND_COLORS = ['#d6757e', '#cb4e5a', '#b13440', '#749ed8'];
const CRUISE_SPEED = 3;
const LINK_DISTANCE = 15;
const SHOCKWAVE_SPEED = 30;

export const HexagonBackdrop = ({ step }: { step: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hexagonsRef = useRef<Hexagon[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let height = 0;
    let frame = 0;
    let previousTime = performance.now();

    const fitToScreen = () => {
      const pixelRatio = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * pixelRatio;
      canvas.height = canvas.clientHeight * pixelRatio;
      height = (canvas.clientHeight / canvas.clientWidth) * 100;
      if (hexagonsRef.current.length === 0) {
        hexagonsRef.current = scatterHexagons(height);
        // Fast-forward so the force field has cleared the text before the first frame.
        for (let tick = 0; tick < 600; tick++) {
          moveHexagons(hexagonsRef.current, height, 1 / 30);
          collideHexagons(hexagonsRef.current);
        }
      }
      drawHexagons(context, hexagonsRef.current);
    };

    const animate = (time: number) => {
      // A tab returning from the background reports a huge gap, which would fling everything.
      const seconds = Math.min((time - previousTime) / 1000, 1 / 30);
      previousTime = time;
      moveHexagons(hexagonsRef.current, height, seconds);
      collideHexagons(hexagonsRef.current);
      drawHexagons(context, hexagonsRef.current);
      frame = requestAnimationFrame(animate);
    };

    const observer = new ResizeObserver(fitToScreen);
    observer.observe(canvas);
    if (!isMotionReduced) frame = requestAnimationFrame(animate);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || step === 0) return;
    const centerY = ((canvas.clientHeight / canvas.clientWidth) * 100) / 2;
    for (const hexagon of hexagonsRef.current) {
      const dx = hexagon.x - 50;
      const dy = hexagon.y - centerY;
      const distance = Math.hypot(dx, dy) || 1;
      const kick = SHOCKWAVE_SPEED * (1 - Math.min(distance / 70, 0.8));
      // Mostly sideways, so repeated shockwaves swirl hexagons around instead of packing the corners.
      hexagon.vx += ((dx * 0.4 - dy) / distance) * kick;
      hexagon.vy += ((dy * 0.4 + dx) / distance) * kick;
      hexagon.spin += (Math.random() - 0.5) * 4;
    }
  }, [step]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
};

function scatterHexagons(height: number): Hexagon[] {
  return Array.from({ length: HEXAGON_COUNT }, (_, index) => {
    const heading = Math.random() * Math.PI * 2;
    return {
      x: Math.random() * 100,
      y: Math.random() * height,
      vx: Math.cos(heading) * CRUISE_SPEED,
      vy: Math.sin(heading) * CRUISE_SPEED,
      radius: 0.6 + Math.random() ** 2 * 2.2,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.8,
      color: BRAND_COLORS[index % BRAND_COLORS.length],
    };
  });
}

function moveHexagons(hexagons: Hexagon[], height: number, seconds: number) {
  for (const hexagon of hexagons) {
    // An elliptical force field around the middle keeps hexagons off the slide's text and logos.
    const dx = (hexagon.x - 50) / 42;
    const dy = (hexagon.y - height / 2) / (height * 0.36);
    const depth = 1 - Math.hypot(dx, dy);
    if (depth > 0) {
      const direction = Math.hypot(dx, dy) || 1;
      hexagon.vx += (dx / direction) * depth * 40 * seconds;
      hexagon.vy += (dy / direction) * depth * 40 * seconds;
    }

    // Speed eases back to a drift after a shockwave or collision instead of dying out.
    const speed = Math.hypot(hexagon.vx, hexagon.vy) || 0.01;
    const easing = 1 + (CRUISE_SPEED / speed - 1) * Math.min(seconds * 1.2, 1);
    hexagon.vx *= easing;
    hexagon.vy *= easing;
    hexagon.spin *= 1 - Math.min(seconds * 0.4, 1) * (Math.abs(hexagon.spin) > 0.4 ? 1 : 0);

    hexagon.x += hexagon.vx * seconds;
    hexagon.y += hexagon.vy * seconds;
    hexagon.angle += hexagon.spin * seconds;

    const { radius } = hexagon;
    if (hexagon.x < radius) hexagon.vx = Math.abs(hexagon.vx);
    if (hexagon.x > 100 - radius) hexagon.vx = -Math.abs(hexagon.vx);
    if (hexagon.y < radius) hexagon.vy = Math.abs(hexagon.vy);
    if (hexagon.y > height - radius) hexagon.vy = -Math.abs(hexagon.vy);
    hexagon.x = Math.min(Math.max(hexagon.x, radius), 100 - radius);
    hexagon.y = Math.min(Math.max(hexagon.y, radius), height - radius);
  }
}

function collideHexagons(hexagons: Hexagon[]) {
  for (const [index, a] of hexagons.entries()) {
    for (const b of hexagons.slice(index + 1)) {
      const distance = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
      const overlap = a.radius + b.radius - distance;
      if (overlap <= 0) continue;

      const normalX = (b.x - a.x) / distance;
      const normalY = (b.y - a.y) / distance;
      const massA = a.radius ** 2;
      const massB = b.radius ** 2;
      const shareA = massB / (massA + massB);
      const shareB = massA / (massA + massB);
      a.x -= normalX * overlap * shareA;
      a.y -= normalY * overlap * shareA;
      b.x += normalX * overlap * shareB;
      b.y += normalY * overlap * shareB;

      const closingSpeed = (a.vx - b.vx) * normalX + (a.vy - b.vy) * normalY;
      if (closingSpeed <= 0) continue;
      a.vx -= 2 * closingSpeed * shareA * normalX;
      a.vy -= 2 * closingSpeed * shareA * normalY;
      b.vx += 2 * closingSpeed * shareB * normalX;
      b.vy += 2 * closingSpeed * shareB * normalY;
      [a.spin, b.spin] = [b.spin, a.spin];
    }
  }
}

function drawHexagons(context: CanvasRenderingContext2D, hexagons: Hexagon[]) {
  const { width, height } = context.canvas;
  const scale = width / 100;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.setTransform(scale, 0, 0, scale, 0, 0);

  context.lineWidth = 0.08;
  context.strokeStyle = '#d6757e';
  for (const [index, a] of hexagons.entries()) {
    for (const b of hexagons.slice(index + 1)) {
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (distance > LINK_DISTANCE) continue;
      context.globalAlpha = 0.45 * (1 - distance / LINK_DISTANCE);
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
    }
  }

  context.lineWidth = 0.18;
  for (const hexagon of hexagons) {
    context.beginPath();
    for (let corner = 0; corner < 6; corner++) {
      const theta = hexagon.angle + (corner * Math.PI) / 3;
      context.lineTo(
        hexagon.x + Math.cos(theta) * hexagon.radius,
        hexagon.y + Math.sin(theta) * hexagon.radius,
      );
    }
    context.closePath();
    context.fillStyle = hexagon.color;
    context.strokeStyle = hexagon.color;
    context.globalAlpha = 0.25;
    context.fill();
    context.globalAlpha = 0.9;
    context.stroke();
  }
}
