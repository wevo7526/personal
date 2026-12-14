import { Terrain } from "./terrain";
import { Work } from "./work";

export default function Home() {
  return (
    <div className="shell" id="top">
      <header>
        <a href="#top" aria-label="William Evans, home" className="monogram">
          <svg viewBox="5 15 39 18" width="46" height="24" fill="currentColor" aria-hidden="true">
            <path d="M5 15h5l1 11 5-11h4l1 11 5-11h5l-9 18h-5l-1-9-4 9H7zm28 0h11l-2 4H31zm-3.5 7h11l-2 4h-11zM26 29h11l-2 4H24z" />
          </svg>
        </a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a className="github" href="https://github.com/wevo7526" target="_blank" rel="noopener noreferrer">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .7C5.65.7.5 5.85.5 12.2c0 5.08 3.3 9.39 7.87 10.91.58.1.79-.25.79-.55l-.02-2.14c-3.2.7-3.87-1.35-3.87-1.35-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.99 10.99 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14l-.02 3.12c0 .3.21.66.8.55A11.51 11.51 0 0 0 23.5 12.2C23.5 5.85 18.35.7 12 .7Z" />
            </svg>
            GitHub
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 13 13 3M4 3h9v9" />
            </svg>
          </a>
        </nav>
      </header>
      <main>
        <section className="hero" aria-labelledby="name">
          <Terrain />
          <div className="intro">
            <p className="role">Full-Stack Software Architect</p>
            <h1 id="name">William Evans<span>.</span></h1>
            <p className="summary">
              I’m a product-first builder interested in markets, math, and geopolitics.
            </p>
          </div>
        </section>
        <Work />
        <section id="about" aria-labelledby="about-title">
          <h2 id="about-title">About me</h2>
          <div>
            <p>
              I’m a product-first builder. I’m obsessed with solving problems
              and making sure what I build actually adds value for my users.
            </p>
            <p>
              I’m into markets, math, and geopolitics. I’ve been in AI for
              five years now, since before the ChatGPT moment in 2022.
            </p>
            <p>
              I think a lot about how AI uses context across the entire
              ecosystem it’s part of. I want AI to own the ontology it sits
              within.
            </p>
          </div>
        </section>
      </main>
      <footer>
        <span>© William Evans</span>
        <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </footer>
    </div>
  );
}
