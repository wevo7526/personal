import type { CSSProperties, ReactNode } from "react";
import { totalCommits } from "./build-log";
import { Counter } from "./effects";
import { Arrow, GitHubIcon } from "./icons";
import { Ontology } from "./ontology";
import { projects } from "./projects";
import styles from "./sections.module.css";

const projectName = new Map(projects.map((project) => [project.id, project.name]));
const delay = (i: number) => ({ "--delay": `${i * 90}ms` }) as CSSProperties;

const stats = [
  { value: 5, label: "years building with AI" },
  { value: projects.length, label: "projects built" },
  { value: totalCommits, label: "commits in 2026" },
  { value: 44_247, label: "13F holdings in MarketGraph" },
];

export function Stats() {
  return (
    <section className={styles.stats} aria-label="At a glance">
      <dl>
        {stats.map(({ value, label }, i) => (
          <div key={label} data-reveal style={delay(i)}>
            <dt>{label}</dt>
            <dd><Counter value={value} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const icons: Record<string, ReactNode> = {
  markets: (
    <>
      <path className={styles.trace} pathLength={1} d="M4 34 14 24l7 5 10-13 7 6 8-12" />
      <path className={styles.fill} d="M4 34 14 24l7 5 10-13 7 6 8-12v24H4z" />
    </>
  ),
  math: (
    <>
      <path className={styles.trace} pathLength={1} d="M3 36c7 0 9-1 12-9s5-19 10-19 7 11 10 19 5 9 12 9" />
      <path className={styles.tick} d="M25 8v28M15 26v10M35 26v10" />
    </>
  ),
  geopolitics: (
    <>
      <circle className={styles.trace} pathLength={1} cx="25" cy="22" r="16" />
      <ellipse className={styles.meridian} cx="25" cy="22" rx="7" ry="16" />
      <path className={styles.tick} d="M9 22h32M12 14h26M12 30h26" />
    </>
  ),
  ai: (
    <>
      <path className={styles.trace} pathLength={1} d="M10 30 22 12l15 8-15 18L10 30l27-10M22 12v26" />
      {[[10, 30], [22, 12], [37, 20], [22, 38]].map(([cx, cy], i) => (
        <circle key={i} className={styles.node} cx={cx} cy={cy} r="3.2" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </>
  ),
};

const areas = [
  {
    id: "markets",
    title: "Markets",
    text: "Ownership data from SEC filings, research tools for investment teams, and backtesting.",
    projects: ["marketgraph", "quantos", "alphaengine"],
  },
  {
    id: "math",
    title: "Math",
    text: "Deflated Sharpe ratios, overfitting tests, and econometric methods like difference-in-differences and synthetic control.",
    projects: ["alphaengine", "polinote"],
  },
  {
    id: "geopolitics",
    title: "Geopolitics",
    text: "International events from 1972 to today, linked to the market moves that followed.",
    projects: ["geograph"],
  },
  {
    id: "ai",
    title: "AI",
    text: "Agents that query a shared graph and cite the evidence behind each answer.",
    projects: ["pergeai", "marketgraph", "polinote"],
  },
];

export function Focus() {
  return (
    <section id="focus" className={styles.focus} aria-labelledby="focus-title">
      <div className={styles.heading} data-reveal>
        <p className="eyebrow">Focus</p>
        <h2 id="focus-title">What I work on</h2>
      </div>
      <ul>
        {areas.map((area, i) => (
          <li key={area.id} data-reveal style={delay(i)}>
            <svg viewBox="0 0 50 44" className={styles.icon} aria-hidden="true">{icons[area.id]}</svg>
            <h3>{area.title}</h3>
            <p>{area.text}</p>
            <div className={styles.chips}>
              {area.projects.map((id) => (
                <a key={id} href={`#project-${id}`}>{projectName.get(id)}</a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const principles = [
  {
    title: "Schema first",
    text: "One LinkML file defines every node and relationship. The graph’s tables and validation rules are generated from it.",
  },
  {
    title: "Evidence required",
    text: "A sourced relationship without its filing or source is rejected before it reaches the graph.",
  },
  {
    title: "Shared with agents",
    text: "An MCP server exposes the same graph, so an agent follows the same relationships a person can inspect.",
  },
];

export function Approach() {
  return (
    <section id="approach" className={styles.approach} aria-labelledby="approach-title">
      <div data-reveal>
        <p className="eyebrow">How I think about AI</p>
        <h2 id="approach-title">AI should own the ontology it sits within.</h2>
        <p className={styles.lede}>
          Here’s what that looks like in MarketGraph and GeoGraph. A LinkML schema defines every entity and
          relationship, Kùzu stores the graph, and each sourced relationship has to point to the record it
          came from. People explore the graph in the browser, and agents query the same graph over MCP.
        </p>
        <dl className={styles.principles}>
          {principles.map(({ title, text }, i) => (
            <div key={title} data-reveal style={delay(i + 1)}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div data-reveal style={delay(1)}>
        <Ontology />
      </div>
    </section>
  );
}

const stack = [
  "TypeScript", "Python", "Rust", "Next.js", "React", "FastAPI", "PostgreSQL", "Kùzu",
  "LinkML", "Three.js", "MCP", "NumPy", "SciPy", "Jupyter", "SQLite", "Railway", "Vercel",
];

export function Stack() {
  return (
    <section className={styles.stack} aria-label="Technologies I use">
      {[false, true].map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined}>
          {stack.map((item) => <li key={item}>{item}</li>)}
        </ul>
      ))}
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title" data-reveal>
      <p className="eyebrow">Contact</p>
      <h2 id="contact-title">Have a hard problem? I’d like to hear about it.</h2>
      <div className={styles.actions}>
        <a className="button primary" href="https://github.com/wevo7526" target="_blank" rel="noopener noreferrer">
          <GitHubIcon /> Find me on GitHub <Arrow direction="external" />
        </a>
        <a className="button" href="#work">Browse the work <Arrow direction="up" /></a>
      </div>
    </section>
  );
}
