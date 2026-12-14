import { BuildLog } from "./build-log";
import { RevealObserver, Scramble } from "./effects";
import { Arrow, GitHubIcon } from "./icons";
import { Approach, Contact, Focus, Stack, Stats } from "./sections";
import { Terrain } from "./terrain";
import { Work } from "./work";

export default function Home() {
  return (
    <div id="top">
      <RevealObserver />
      <header className="site-header">
        <div className="shell header-inner">
          <a href="#top" aria-label="William Evans, home" className="monogram">
            <svg viewBox="5 15 39 18" width="46" height="24" fill="currentColor" aria-hidden="true">
              <path d="M5 15h5l1 11 5-11h4l1 11 5-11h5l-9 18h-5l-1-9-4 9H7zm28 0h11l-2 4H31zm-3.5 7h11l-2 4h-11zM26 29h11l-2 4H24z" />
            </svg>
          </a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a className="nav-extra" href="#approach">Approach</a>
            <a className="nav-extra" href="#log">Build log</a>
            <a href="#about">About</a>
            <a className="github" href="https://github.com/wevo7526" target="_blank" rel="noopener noreferrer">
              <GitHubIcon />
              GitHub
              <Arrow direction="external" />
            </a>
          </nav>
        </div>
      </header>
      <main className="shell">
        <section className="hero" aria-labelledby="name">
          <Terrain />
          <div className="intro">
            <p className="role"><Scramble text="Full-Stack Software Architect" /></p>
            <h1 id="name">William Evans<span>.</span></h1>
            <p className="summary">
              I’m a product-first builder interested in markets, math, and geopolitics.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#work">Explore my work <Arrow direction="down" /></a>
              <a className="button" href="#approach">How I think about AI</a>
            </div>
            <p className="now"><span aria-hidden="true" />Now building PergeAI</p>
          </div>
        </section>
        <Stats />
        <Work />
        <Focus />
        <Approach />
        <BuildLog />
        <Stack />
        <section id="about" aria-labelledby="about-title">
          <h2 id="about-title" data-reveal>About me</h2>
          <div>
            <p data-reveal>
              I’m a product-first builder. I’m obsessed with solving problems
              and making sure what I build actually adds value for my users.
            </p>
            <p data-reveal>
              I’m into markets, math, and geopolitics. I’ve been in AI for
              five years now, since before the ChatGPT moment in 2022.
            </p>
            <p data-reveal>
              I think a lot about how AI uses context across the entire
              ecosystem it’s part of. I want AI to own the ontology it sits
              within.
            </p>
          </div>
        </section>
        <Contact />
      </main>
      <footer className="shell">
        <span>© 2026 William Evans</span>
        <span className="built">
          Built with Next.js 16, React 19, and TypeScript.{" "}
          <a href="https://github.com/wevo7526/personal" target="_blank" rel="noopener noreferrer">View source</a>
        </span>
        <a href="#top">Back to top <Arrow direction="up" /></a>
      </footer>
    </div>
  );
}
