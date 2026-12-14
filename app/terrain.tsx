"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";
import {
  markers,
  peaks,
  restingView,
  spectrum,
  spectrumAxis,
  surfacePoint,
  terrainColumns,
  terrainHeight as height,
  terrainPolylines,
  terrainRows,
  terrainWidth as width,
  type View,
} from "./terrain-model";

const columns = terrainColumns * 2 + 1;
const rows = terrainRows + 1;
const introSeconds = 1.8;
const float = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const rgb = (hex: string) => `vec3(${[1, 3, 5].map((i) => float(parseInt(hex.slice(i, i + 2), 16) / 255)).join(", ")})`;

const vertexShader = `
precision highp float;
attribute vec3 a_point;
uniform vec4 u_view;
uniform float u_scale;
uniform float u_mode;
varying vec2 v_position;
varying float v_alpha;

float elevation(float x, float z, float t) {
  float ridge = 0.0;
  ${peaks.map(([center, depth, spread, amplitude], i) => `{
    float u = (x - ${float(center)}) / ${float(spread)};
    float v = (z - ${float(depth)}) / 0.24;
    ridge += ${float(amplitude)} * (1.0 + 0.06 * sin(t * 0.6 + ${float(i * 1.7)})) * exp(-(u * u + v * v));
  }`).join("")}
  float folds = sin(x * 0.038 + z * 12.0 + t * 0.8) * 8.0
    + sin(x * 0.073 - z * 19.0 - t * 0.55) * 4.0
    + cos(x * 0.15 + z * 21.0 + t * 1.1) * 2.0;
  return ridge + folds * (ridge / 90.0 + 0.35);
}

void main() {
  float z = a_point.y;
  float x = 360.0 + a_point.x * (3.5 + 1.4 * z) - z * 65.0;
  float h = elevation(x, z, u_view.x) * u_view.y;
  vec2 p = vec2(x + u_view.z * (z - 0.45) * 46.0, 180.0 + z * (155.0 + u_view.w * 18.0) - h);
  if (a_point.z < 0.5) p.y = ${float(height)};
  float light = clamp(0.28 + h / 160.0, 0.12, 1.0);
  v_position = p;
  v_alpha = u_mode < 0.5 ? 0.33 * (1.0 - z * z) : u_mode < 1.5 ? 0.14 : light;
  gl_PointSize = (0.65 + light * 0.95) * u_scale;
  gl_Position = vec4(p.x / ${float(width)} * 2.0 - 1.0, 1.0 - p.y / ${float(height)} * 2.0, 0.0, 1.0);
}`;

const fragmentShader = `
precision mediump float;
uniform float u_mode;
varying vec2 v_position;
varying float v_alpha;

vec3 spectrum(vec2 p) {
  vec2 axis = vec2(${float(spectrumAxis.to[0] - spectrumAxis.from[0])}, ${float(spectrumAxis.to[1] - spectrumAxis.from[1])});
  float t = clamp(dot(p - vec2(${spectrumAxis.from.map(float).join(", ")}), axis) / dot(axis, axis), 0.0, 1.0) * 3.0;
  if (t < 1.0) return mix(${rgb(spectrum[0])}, ${rgb(spectrum[1])}, t);
  if (t < 2.0) return mix(${rgb(spectrum[1])}, ${rgb(spectrum[2])}, t - 1.0);
  return mix(${rgb(spectrum[2])}, ${rgb(spectrum[3])}, t - 2.0);
}

void main() {
  vec3 color = u_mode > 0.5 && u_mode < 1.5 ? ${rgb("#060c14")} : spectrum(v_position);
  gl_FragColor = vec4(color * v_alpha, v_alpha);
}`;

// Each row is drawn back to front as a line, a skirt down to the bottom edge that dims the rows
// behind it, then its dots.
function geometry() {
  const surface = rows * columns;
  const data = new Float32Array((surface + rows * columns * 2) * 3);
  let i = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = -terrainColumns; col <= terrainColumns; col++) data.set([col, row / terrainRows, 1], (i++) * 3);
  }
  for (let row = 0; row < rows; row++) {
    for (let col = -terrainColumns; col <= terrainColumns; col++) {
      data.set([col, row / terrainRows, 1], (i++) * 3);
      data.set([col, row / terrainRows, 0], (i++) * 3);
    }
  }
  return { data, surface };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const { data, surface } = geometry();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, "a_point");
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const view = gl.getUniformLocation(program, "u_view");
  const scale = gl.getUniformLocation(program, "u_scale");
  const mode = gl.getUniformLocation(program, "u_mode");

  return {
    resize() {
      const pixels = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      canvas.width = pixels;
      canvas.height = Math.round(pixels / 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(scale, canvas.width / width);
    },
    draw({ time, rise, yaw, pitch }: View) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(view, time, rise, yaw, pitch);
      for (let row = 0; row < rows; row++) {
        gl.uniform1f(mode, 0);
        gl.drawArrays(gl.LINE_STRIP, row * columns, columns);
        gl.uniform1f(mode, 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, surface + row * columns * 2, columns * 2);
        gl.uniform1f(mode, 2);
        gl.drawArrays(gl.POINTS, row * columns, columns);
      }
    },
  };
}

function placeMarkers(groups: (SVGGElement | null)[], view: View) {
  markers.forEach(([x, z, rise], i) => {
    const group = groups[i];
    if (!group) return;
    const point = surfacePoint(x, z, view);
    const top = -rise * view.rise;
    group.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    group.children[0].setAttribute("y1", top.toFixed(2));
    group.children[2].setAttribute("y", (top - 2).toFixed(2));
  });
}

function drawStatic(group: SVGGElement) {
  for (const { points, opacity } of terrainPolylines(2)) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    line.setAttribute("points", points);
    line.setAttribute("stroke-opacity", opacity.toFixed(2));
    group.append(line);
  }
}

export function Terrain() {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<SVGGElement>(null);
  const markerGroups = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const element = canvas.current!;
    const staticGroup = fallback.current!;
    const groups = markerGroups.current;
    const renderer = createRenderer(element);
    container.current?.setAttribute("data-ready", "");

    if (!renderer) {
      drawStatic(staticGroup);
      placeMarkers(groups, restingView);
      return () => staticGroup.replaceChildren();
    }

    const pointer = { x: 0, y: 0 };
    const view: View = { ...restingView, rise: 0 };
    const still = prefersReducedMotion();
    let start = 0;
    let frame = 0;

    const render = (current: View) => {
      renderer.draw(current);
      placeMarkers(groups, current);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      start ||= now;
      const elapsed = (now - start) / 1000;
      view.time = elapsed;
      view.rise = 1 - (1 - Math.min(1, elapsed / introSeconds)) ** 3;
      view.yaw += (pointer.x - view.yaw) * 0.04;
      view.pitch += (pointer.y - view.pitch) * 0.04;
      render(view);
    };

    const resize = new ResizeObserver(() => {
      renderer.resize();
      if (still) render(restingView);
    });
    resize.observe(element);
    if (still) return () => resize.disconnect();

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    visibility.observe(element);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const [[x1, y1], [x2, y2]] = [spectrumAxis.from, spectrumAxis.to];
  return (
    <div className="terrain" ref={container} aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <pattern id="terrain-dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect x="19.5" y="19.5" width="1" height="1" fill="#284454" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#terrain-dots)" />
      </svg>
      <canvas ref={canvas} />
      <svg viewBox={`0 0 ${width} ${height}`} className="terrain-overlay">
        <defs>
          <linearGradient id="terrain-spectrum" gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
            {spectrum.map((color, i) => <stop key={color} offset={i / (spectrum.length - 1)} stopColor={color} />)}
          </linearGradient>
        </defs>
        <g ref={fallback} fill="none" stroke="url(#terrain-spectrum)" strokeWidth="0.7" />
        {markers.map((_, i) => (
          <g key={i} ref={(group) => { markerGroups.current[i] = group; }} className="marker"
            style={{ animationDelay: `${i * 0.6}s` }}>
            <line x1="0" x2="0" y2="0" />
            <circle r="4" className="ping" />
            <rect x="-2" width="4" height="4" />
            <circle r="3.6" className="beacon" />
          </g>
        ))}
      </svg>
    </div>
  );
}
