import type { CSSProperties } from "react";
import { activity } from "./activity";
import styles from "./build-log.module.css";

const day = 86_400_000;
const start = Date.parse(activity.start);
const weeks = Math.ceil(activity.counts.length / 7);
export const totalCommits = activity.counts.reduce((sum, count) => sum + count, 0);

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const weekOf = (date: string) => Math.floor((Date.parse(date) - start) / day / 7);
const level = (count: number) => (count === 0 ? 0 : count < 4 ? 1 : count < 10 ? 2 : count < 25 ? 3 : 4);

const months = Array.from({ length: weeks }, (_, week) => ({ week, label: monthName.format(start + week * 7 * day) }))
  .filter(({ label }, i, all) => i === 0 || label !== all[i - 1].label);

// Long bars carry their label inside; short ones put it beside the bar, on whichever side has room.
function labelColumn(from: number, to: number) {
  if (to - from > weeks * 0.4) return { place: "inside", column: `${from} / ${to}` };
  if (from > weeks * 0.6) return { place: "before", column: `1 / ${from}` };
  return { place: "after", column: `${to} / -1` };
}

const busiest = activity.counts.reduce((best, count, i) => (count > activity.counts[best] ? i : best), 0);
const quantos = activity.projects.find((project) => project.id === "quantos")!;

export function BuildLog() {
  return (
    <section id="log" className={styles.log} aria-labelledby="log-title">
      <div className={styles.copy} data-reveal>
        <p className="eyebrow">Build log</p>
        <h2 id="log-title">{totalCommits.toLocaleString("en-US")} commits since April</h2>
        <p>
          Every square is a day of commits across my six repositories this year. quantOS accounts
          for {quantos.commits.toLocaleString("en-US")} of them. My busiest day
          was {shortDate.format(start + busiest * day)}, with {activity.counts[busiest]} commits.
        </p>
      </div>
      <div className={styles.chart} style={{ "--weeks": weeks } as CSSProperties} data-reveal>
        <div className={styles.months} aria-hidden="true">
          {months.map(({ week, label }) => (
            <span key={label} style={{ gridColumn: week + 1 }}>{label}</span>
          ))}
        </div>
        <div className={styles.grid} role="img"
          aria-label={`${totalCommits} commits between ${shortDate.format(start)} and ${shortDate.format(Date.parse(activity.through))}`}>
          {activity.counts.map((count, i) => (
            <span key={i} data-level={level(count)} style={{ "--week": Math.floor(i / 7) } as CSSProperties}
              title={`${shortDate.format(start + i * day)}: ${count} ${count === 1 ? "commit" : "commits"}`} />
          ))}
        </div>
        <ol className={styles.lanes}>
          {activity.projects.map((project, i) => {
            const from = weekOf(project.first) + 1;
            const to = weekOf(project.last) + 2;
            const { place, column } = labelColumn(from, to);
            return (
              <li key={project.id} style={{ "--i": i } as CSSProperties}>
                <span className={styles.bar} style={{ gridColumn: `${from} / ${to}` }} />
                <span className={styles.label} data-place={place} style={{ gridColumn: column }}>
                  {project.name} <b>{project.commits.toLocaleString("en-US")}</b>
                </span>
              </li>
            );
          })}
        </ol>
        <div className={styles.legend} aria-hidden="true">
          Less {[0, 1, 2, 3, 4].map((n) => <span key={n} data-level={n} />)} More
        </div>
      </div>
    </section>
  );
}
