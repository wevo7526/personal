import { ImageResponse } from "next/og";
import { projects } from "./projects";
import { spectrum, spectrumAxis, terrainHeight, terrainPolylines, terrainWidth } from "./terrain-model";

export const alt = "William Evans, Full-Stack Software Architect";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function terrainSvg() {
  const rows = terrainPolylines(2)
    .map(({ points, opacity }) => `<polyline points="${points}" stroke-opacity="${opacity.toFixed(2)}"/>`)
    .join("");
  const stops = spectrum.map((color, i) => `<stop offset="${i / (spectrum.length - 1)}" stop-color="${color}"/>`).join("");
  const [[x1, y1], [x2, y2]] = [spectrumAxis.from, spectrumAxis.to];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${terrainWidth} ${terrainHeight}">
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient></defs>
<g fill="none" stroke="url(#g)" stroke-width="0.9">${rows}</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#070c12",
          backgroundImage:
            "radial-gradient(circle at 78% 42%, rgba(15,87,74,0.45), transparent 45%), radial-gradient(circle at 62% 70%, rgba(14,78,158,0.4), transparent 45%)",
          color: "#f3f8ff",
          padding: "72px 80px",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={terrainSvg()} width={860} height={430} alt=""
          style={{ position: "absolute", right: -230, top: 92 }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex",
          backgroundImage: "linear-gradient(90deg, #070c12 0%, #070c12 49%, rgba(7,12,18,0) 72%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#80c4ff" }}>
              <div style={{ width: 40, height: 3, background: "linear-gradient(90deg, #569bff, #66efbd)" }} />
              Full-Stack Software Architect
            </div>
            <div style={{ display: "flex", fontSize: 104, letterSpacing: -6, marginTop: 28, lineHeight: 1 }}>
              William Evans<span style={{ color: "#66efbd" }}>.</span>
            </div>
            <div style={{ display: "flex", fontSize: 32, color: "#b5c5d7", marginTop: 28, maxWidth: 520, lineHeight: 1.35 }}>
              Product-first builder interested in markets, math, and geopolitics.
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 22, color: "#8fa9c4" }}>
            {projects.map((project) => (
              <div key={project.id} style={{ display: "flex", padding: "8px 14px", border: "1px solid #24384d",
                borderRadius: 10, background: "rgba(16,31,48,0.8)" }}>
                {project.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
