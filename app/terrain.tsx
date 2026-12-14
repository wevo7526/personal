"use client";

import { useEffect, useRef } from "react";

const width = 720;
const height = 360;

// Project a set of ridges onto a shallow plane, back to front.
function elevation(x: number, z: number) {
  const peak = (center: number, depth: number, spread: number, amplitude: number) =>
    amplitude * Math.exp(-(((x - center) / spread) ** 2 + ((z - depth) / 0.24) ** 2));

  const ridge =
    peak(215, 0.33, 96, 82) +
    peak(388, 0.29, 90, 151) +
    peak(503, 0.48, 128, 99) +
    peak(342, 0.74, 124, 88) +
    peak(150, 0.78, 102, 41);
  const folds =
    Math.sin(x * 0.038 + z * 12) * 8 +
    Math.sin(x * 0.073 - z * 19) * 4 +
    Math.cos(x * 0.15 + z * 21) * 2;
  return ridge + folds * (ridge / 90 + 0.35);
}

function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);

  ctx.fillStyle = "#284454";
  for (let x = 20; x < width; x += 20) {
    for (let y = 20; y < height; y += 20) {
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const spectrum = ctx.createLinearGradient(120, 260, 565, 100);
  spectrum.addColorStop(0, "#648bff");
  spectrum.addColorStop(0.4, "#51baff");
  spectrum.addColorStop(0.7, "#5aeeed");
  spectrum.addColorStop(1, "#6cf1ae");

  for (let row = 0; row <= 100; row++) {
    const z = row / 100;
    const points = [];
    ctx.beginPath();
    for (let col = -100; col <= 100; col++) {
      const x = 360 + col * (3.5 + 1.4 * z) - z * 65;
      const h = elevation(x, z);
      const y = 180 + z * 155 - h;
      points.push({ x, y, h });
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = spectrum;
    ctx.globalAlpha = 0.33 * (1 - z * z);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.fillStyle = "rgba(6,12,20,0.14)";
    ctx.fill();

    ctx.fillStyle = spectrum;
    for (const { x, y, h } of points) {
      const light = Math.max(0.12, Math.min(1, 0.28 + h / 160));
      const size = 0.65 + light * 0.95;
      ctx.globalAlpha = light;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }

  for (const [x, z, rise] of [[194, 0.36, 57], [389, 0.3, 34], [493, 0.53, 78], [325, 0.78, 54]]) {
    const y = 180 + z * 155 - elevation(x, z);
    ctx.strokeStyle = "#9eeeff";
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(x, y - rise);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = "#d9fcff";
    ctx.fillRect(x - 2, y - rise - 2, 4, 4);
    ctx.shadowColor = "#56ffca";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

export function Terrain() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvas.current) draw(canvas.current);
  }, []);

  return (
    <div className="terrain" aria-hidden="true">
      <canvas ref={canvas} width={width} height={height} />
    </div>
  );
}
