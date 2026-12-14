"use client";

import { useState } from "react";
import { useReducedMotion } from "./motion";
import styles from "./ontology.module.css";

type Point = { x: number; y: number };
type SchemaNode = Point & { id: string; label: string; evidence?: boolean };
type SchemaEdge = { from: string; to: string; label: string; sourced: boolean; bend?: number };
type Schema = { id: string; name: string; note: string; nodes: SchemaNode[]; edges: SchemaEdge[] };

const schemas: Schema[] = [
  {
    id: "marketgraph",
    name: "MarketGraph",
    note: "HOLDS, DIRECTOR_OF, and TRANSACTED each cite the SEC filing they came from. ISSUES is structural, so it doesn’t need one.",
    nodes: [
      { id: "institution", label: "Institution", x: 110, y: 70 },
      { id: "security", label: "Security", x: 340, y: 70 },
      { id: "company", label: "Company", x: 560, y: 70 },
      { id: "person", label: "Person", x: 560, y: 250 },
      { id: "filing", label: "Filing", x: 290, y: 300, evidence: true },
    ],
    edges: [
      { from: "institution", to: "security", label: "HOLDS", sourced: true },
      { from: "company", to: "security", label: "ISSUES", sourced: false },
      { from: "person", to: "company", label: "DIRECTOR_OF", sourced: true, bend: 110 },
      { from: "person", to: "company", label: "TRANSACTED", sourced: true, bend: -110 },
    ],
  },
  {
    id: "geograph",
    name: "GeoGraph",
    note: "Every event and relationship cites a Source. Loaders write the source first, so the citation always resolves.",
    nodes: [
      { id: "initiator", label: "Actor", x: 110, y: 70 },
      { id: "target", label: "Actor", x: 570, y: 70 },
      { id: "event", label: "Event", x: 340, y: 175 },
      { id: "market", label: "Market", x: 570, y: 280 },
      { id: "source", label: "Source", x: 230, y: 300, evidence: true },
    ],
    edges: [
      { from: "event", to: "initiator", label: "INITIATED_BY", sourced: true },
      { from: "event", to: "target", label: "DIRECTED_AT", sourced: true },
      { from: "initiator", to: "target", label: "RELATES_TO", sourced: true, bend: -40 },
      { from: "event", to: "market", label: "AFFECTED", sourced: true },
    ],
  },
];

function control(a: Point, b: Point, bend = 0): Point {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return {
    x: (a.x + b.x) / 2 + ((b.y - a.y) / length) * bend,
    y: (a.y + b.y) / 2 - ((b.x - a.x) / length) * bend,
  };
}

function midpoint(a: Point, b: Point, c: Point): Point {
  return { x: 0.25 * a.x + 0.5 * c.x + 0.25 * b.x, y: 0.25 * a.y + 0.5 * c.y + 0.25 * b.y };
}

const curve = (a: Point, b: Point, c: Point) => `M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`;
const pillWidth = (label: string) => label.length * 7.4 + 30;

function Diagram({ schema }: { schema: Schema }) {
  const [active, setActive] = useState<string | null>(null);
  const still = useReducedMotion();
  const byId = new Map(schema.nodes.map((node) => [node.id, node]));
  const evidence = schema.nodes.find((node) => node.evidence)!;
  const edges = schema.edges.map((edge, i) => {
    const a = byId.get(edge.from)!;
    const b = byId.get(edge.to)!;
    const c = control(a, b, edge.bend);
    const lit = active === null || active === edge.from || active === edge.to || (edge.sourced && active === evidence.id);
    return { ...edge, key: `${edge.label}-${i}`, d: curve(a, b, c), mid: midpoint(a, b, c), lit };
  });

  return (
    <svg viewBox="0 0 680 340" className={styles.diagram} role="img"
      aria-label={`${schema.name} schema: ${schema.edges.map((edge) =>
        `${byId.get(edge.from)!.label} ${edge.label} ${byId.get(edge.to)!.label}`).join(", ")}`}
      onPointerLeave={() => setActive(null)}>
      <defs>
        <linearGradient id={`edge-${schema.id}`} gradientUnits="userSpaceOnUse" x1="60" x2="620" y1="0" y2="0">
          <stop offset="0" stopColor="#569bff" />
          <stop offset="1" stopColor="#66efbd" />
        </linearGradient>
      </defs>
      {edges.filter((edge) => edge.sourced).map((edge, i) => (
        <path key={`cite-${edge.key}`} className={styles.citation} data-lit={edge.lit}
          style={{ animationDelay: `${600 + i * 120}ms` }}
          d={curve(edge.mid, evidence, control(edge.mid, evidence, 18))} />
      ))}
      {edges.map((edge, i) => (
        <g key={edge.key} className={styles.edge} data-lit={edge.lit} data-sourced={edge.sourced}>
          <path id={`${schema.id}-${i}`} d={edge.d} pathLength={1} stroke={`url(#edge-${schema.id})`}
            style={{ animationDelay: `${i * 140}ms` }} />
          {edge.sourced && !still && (
            <circle r="2.6" className={styles.packet}>
              <animateMotion dur={`${2.8 + i * 0.45}s`} begin={`-${i * 0.9}s`} repeatCount="indefinite">
                <mpath href={`#${schema.id}-${i}`} />
              </animateMotion>
            </circle>
          )}
          <text x={edge.mid.x} y={edge.mid.y + 3.5} style={{ animationDelay: `${300 + i * 140}ms` }}>
            {edge.label}
          </text>
        </g>
      ))}
      {schema.nodes.map((node, i) => {
        const width = pillWidth(node.label);
        return (
          <g key={node.id} className={styles.node} data-evidence={node.evidence}
            data-lit={active === null || active === node.id || edges.some((edge) =>
              edge.lit && (edge.from === node.id || edge.to === node.id || (node.evidence && edge.sourced)))}
            style={{ animationDelay: `${i * 90}ms`, transformOrigin: `${node.x}px ${node.y}px` }}
            onPointerEnter={() => setActive(node.id)}>
            <rect x={node.x - width / 2} y={node.y - 15} width={width} height={30} rx={15} />
            <text x={node.x} y={node.y + 4}>{node.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Ontology() {
  const [current, setCurrent] = useState(schemas[0]);

  return (
    <figure className={styles.figure}>
      <div className={styles.tabs} role="tablist" aria-label="Schema">
        {schemas.map((schema) => (
          <button key={schema.id} role="tab" id={`tab-${schema.id}`} aria-controls="schema-panel"
            aria-selected={current.id === schema.id} onClick={() => setCurrent(schema)}>
            {schema.name}
          </button>
        ))}
        <span className={styles.legend}><i /> cites evidence</span>
      </div>
      <div id="schema-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`}>
        <Diagram key={current.id} schema={current} />
        <figcaption>{current.note}</figcaption>
      </div>
    </figure>
  );
}
