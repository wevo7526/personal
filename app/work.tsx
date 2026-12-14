"use client";

import Image from "next/image";
import { startTransition, useRef, useState, ViewTransition, type CSSProperties, type PointerEvent } from "react";
import { projects, type Project } from "./projects";

const icons = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11",
  external: "M5 19 19 5M6 5h13v13",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  close: "M5 5l14 14M19 5 5 19",
  previous: "M14 5l-7 7 7 7",
  next: "M10 5l7 7-7 7",
  forward: "M4 12h16m-7-7 7 7-7 7",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

function Status({ project }: { project: Project }) {
  return <span className="status" data-status={project.status}>{project.status}</span>;
}

function Visit({ project, compact = false }: { project: Project; compact?: boolean }) {
  if (!project.url) return null;
  const label = project.status === "Open source" ? "View on PyPI" : "Visit site";
  return (
    <a className="visit" href={project.url} target="_blank" rel="noopener noreferrer"
      aria-label={`${project.name}: ${label} (opens in a new tab)`}>
      {!compact && label}
      <Icon name="external" />
    </a>
  );
}

function spotlight(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--y", `${event.clientY - bounds.top}px`);
}

export function Work() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = projects[index];

  function open(i: number) {
    setIndex(i);
    setDirection(0);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  function step(offset: number) {
    setIndex((current) => (current + offset + projects.length) % projects.length);
    setDirection(offset);
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="work-bar" data-reveal>
        <div>
          <h2 id="work-title">Selected work<sup>{String(projects.length).padStart(2, "0")}</sup></h2>
          <p className="work-intro">Six projects across markets, research, and applied AI.</p>
        </div>
        <div className="views" role="group" aria-label="Project layout">
          {(["grid", "list"] as const).map((mode) => (
            <button key={mode} aria-label={`${mode} view`} aria-pressed={view === mode}
              onClick={() => startTransition(() => setView(mode))}>
              <Icon name={mode} />
            </button>
          ))}
        </div>
      </div>
      <div className={`projects ${view}`}>
        {projects.map((project, i) => (
          <ViewTransition key={project.id} name={`project-${project.id}`} update="card">
            <article id={`project-${project.id}`} data-reveal onPointerMove={spotlight}
              style={{ "--delay": `${(i % 2) * 110}ms` } as CSSProperties}>
              <ViewTransition name={`thumbnail-${project.id}`} update="thumbnail">
                <div className={`thumbnail ${project.id}`}>
                  <Image src={`/${project.id}.webp`} alt={project.alt} width={960} height={540}
                    loading={i < 2 ? "eager" : "lazy"}
                    sizes="(max-width: 700px) 92vw, (max-width: 1200px) 45vw, 540px" />
                </div>
              </ViewTransition>
              <div className="card-info">
                <div className="card-heading">
                  <h3>
                    <button aria-label={`Preview ${project.name}`} aria-haspopup="dialog" onClick={() => open(i)}>
                      {project.name}
                    </button>
                  </h3>
                  <Status project={project} />
                  {project.url ? <Visit project={project} compact /> : <Icon name="expand" />}
                </div>
                <p>{project.summary}</p>
                <div className="card-meta">
                  <span>{project.stack.slice(0, 3).join(" · ")}</span>
                  <span aria-hidden="true">Details <Icon name="forward" /></span>
                </div>
              </div>
            </article>
          </ViewTransition>
        ))}
      </div>
      <dialog ref={dialog} aria-labelledby="project-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}>
        <div className="preview-bar">
          <h3 id="project-title" aria-live="polite">{selected.name}</h3>
          <Status project={selected} />
          <div className="actions">
            <button aria-label="Previous project" onClick={() => step(-1)}><Icon name="previous" /></button>
            <button aria-label="Next project" onClick={() => step(1)}><Icon name="next" /></button>
            <button aria-label="Close preview" onClick={() => dialog.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="preview" key={selected.id} data-direction={direction}>
          <a className="full-size" href={`/${selected.id}.webp`} target="_blank"
            rel="noopener noreferrer" aria-label={`Open full-size ${selected.name} screenshot in a new tab`}>
            <Image src={`/${selected.id}.webp`} alt={selected.alt} width={1800} height={1013} unoptimized />
          </a>
          <div className="details">
            <h4>{selected.question}</h4>
            <p>{selected.detail}</p>
            <dl>
              {selected.features.map(({ title, description }) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="project-tools">
            <ul aria-label="Technologies">
              {selected.stack.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <Visit project={selected} />
          </div>
        </div>
      </dialog>
    </section>
  );
}
