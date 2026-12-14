export const terrainWidth = 720;
export const terrainHeight = 360;
export const terrainRows = 100;
export const terrainColumns = 100;

export const peaks = [
  [215, 0.33, 96, 82],
  [388, 0.29, 90, 151],
  [503, 0.48, 128, 99],
  [342, 0.74, 124, 88],
  [150, 0.78, 102, 41],
] as const;

export const markers = [
  [194, 0.36, 57],
  [389, 0.3, 34],
  [493, 0.53, 78],
  [325, 0.78, 54],
] as const;

export const spectrum = ["#648bff", "#51baff", "#5aeeed", "#6cf1ae"] as const;
export const spectrumAxis = { from: [120, 260], to: [565, 100] } as const;

export type View = { time: number; rise: number; yaw: number; pitch: number };

export const restingView: View = { time: 0, rise: 1, yaw: 0, pitch: 0 };

// Height of the ridge field at world column x and depth z (0 is the back row, 1 the front).
// The WebGL vertex shader in terrain.tsx mirrors this function; keep the two in sync.
export function elevation(x: number, z: number, time = 0) {
  let ridge = 0;
  for (let i = 0; i < peaks.length; i++) {
    const [center, depth, spread, amplitude] = peaks[i];
    const breathe = 1 + 0.06 * Math.sin(time * 0.6 + i * 1.7);
    ridge += amplitude * breathe * Math.exp(-(((x - center) / spread) ** 2 + ((z - depth) / 0.24) ** 2));
  }
  const folds =
    Math.sin(x * 0.038 + z * 12 + time * 0.8) * 8 +
    Math.sin(x * 0.073 - z * 19 - time * 0.55) * 4 +
    Math.cos(x * 0.15 + z * 21 + time * 1.1) * 2;
  return ridge + folds * (ridge / 90 + 0.35);
}

export function worldX(column: number, z: number) {
  return 360 + column * (3.5 + 1.4 * z) - z * 65;
}

// Screen position of a surface point, with yaw and pitch giving a slight camera parallax.
export function surfacePoint(x: number, z: number, view: View) {
  const h = elevation(x, z, view.time) * view.rise;
  return {
    x: x + view.yaw * (z - 0.45) * 46,
    y: 180 + z * (155 + view.pitch * 18) - h,
    h,
  };
}

// Every `step`th row as an SVG polyline, back to front, for static renderings of the terrain.
export function terrainPolylines(step: number, view = restingView) {
  const rows: { points: string; opacity: number }[] = [];
  for (let row = 0; row <= terrainRows; row += step) {
    const z = row / terrainRows;
    const points: string[] = [];
    for (let col = -terrainColumns; col <= terrainColumns; col += step) {
      const { x, y } = surfacePoint(worldX(col, z), z, view);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    rows.push({ points: points.join(" "), opacity: 0.08 + 0.7 * (1 - z * z) });
  }
  return rows;
}
