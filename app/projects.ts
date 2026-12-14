export type Project = {
  id: string;
  name: string;
  alt: string;
  summary: string;
  question: string;
  detail: string;
  features: { title: string; description: string }[];
  stack: string[];
} & (
  | { status: "Not live"; url?: never }
  | { status: "Live" | "Open source"; url: string }
);

export const projects: Project[] = [
  {
    id: "marketgraph",
    name: "MarketGraph",
    status: "Not live",
    alt: "MarketGraph’s 3D network showing Nvidia’s institutional owners and board connections",
    summary: "Explore a 3D map of US public companies, the funds that own them, and the directors who sit on their boards.",
    question: "Which stocks are hedge funds crowding into?",
    detail: "A stock can appear in dozens of portfolios and still be a small bet for every manager. MarketGraph combines the number of funds holding a stock with the share of each portfolio it represents.",
    features: [
      {
        title: "From graph to filing",
        description: "Select a company to explore its owners, follow a director to another board, or trace a connection to the original SEC filing.",
      },
      {
        title: "Two ways to explore",
        description: "The Three.js explorer and an MCP server query the same Kùzu graph, so an AI agent can follow the same paths as a researcher.",
      },
    ],
    stack: ["Python", "Kùzu", "Three.js", "React", "MCP"],
  },
  {
    id: "quantos",
    name: "quantOS",
    status: "Live",
    url: "https://qosai.app/",
    alt: "quantOS homepage introducing its quantitative finance platform",
    summary: "A workspace for investment teams to compare backtests, review portfolio risk, and document committee decisions.",
    question: "What would it take to defend this strategy in committee?",
    detail: "A researcher can bring a study from a local Python session into quantOS. The team can then review the assumptions behind the results alongside the portfolio decision they informed.",
    features: [
      {
        title: "The cost of an idea",
        description: "Reviewers can inspect commissions, slippage, borrowing costs, and the number of strategy variants tested before the team picked one.",
      },
      {
        title: "A record of the decision",
        description: "A SHA-256 seal lets reviewers check a study offline for changes. Linked sign-offs preserve who reviewed it and why.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Python", "FastAPI"],
  },
  {
    id: "pergeai",
    name: "PergeAI",
    status: "Live",
    url: "https://www.pergeai.com/",
    alt: "Perge’s landing page with a sunrise over orange mountain ranges",
    summary: "Six AI specialists help teams map a workflow, decide where automation would help, and measure the results of a pilot.",
    question: "Would AI actually speed up this workflow?",
    detail: "If requests spend days waiting for approval, writing the first draft faster might save very little time. PergeAI helps a team locate the delay before deciding what to automate.",
    features: [
      {
        title: "Find the bottleneck",
        description: "Import timestamped records to compare time between steps and spot repeat visits. Specialists use those records and staff interviews to compare AI with simpler process changes.",
      },
      {
        title: "Test the change",
        description: "The team approves a pilot, gives each step an owner, and chooses a measure. New observations appear alongside the starting baseline.",
      },
    ],
    stack: ["Rust", "TypeScript", "React", "PostgreSQL"],
  },
  {
    id: "polinote",
    name: "PoliNote",
    status: "Live",
    url: "https://polinote.vercel.app/",
    alt: "PoliNote’s entry screen for the policy workbench and perspective sandbox",
    summary: "An econometrics workbench that turns a policy question into a reproducible study using public economic data.",
    question: "Did a policy change employment, or did the two just coincide?",
    detail: "PoliNote asks researchers to commit to a population, time window, and method before fetching the data. If a study lacks a credible comparison group, it labels a before-and-after result as descriptive.",
    features: [
      {
        title: "Challenge the estimate",
        description: "Run an event study or a difference-in-differences analysis, then change the time window or test a placebo date to see how much the conclusion depends on those choices.",
      },
      {
        title: "Reproduce the report",
        description: "Code checks numerical claims against the estimates they cite. A runnable Jupyter notebook lets another researcher repeat the analysis.",
      },
    ],
    stack: ["TypeScript", "Next.js", "Jupyter", "FRED", "World Bank WDI"],
  },
  {
    id: "geograph",
    name: "GeoGraph",
    status: "Not live",
    alt: "GeoGraph’s interactive globe mapping geopolitical relationships across regions",
    summary: "An interactive geopolitical archive for comparing international events since 1972 with the market moves that followed.",
    question: "How did markets react the last time these countries clashed?",
    detail: "GeoGraph lets a researcher start with two countries and follow their relationship through alliances, disputes, and changes in the political landscape. It compares events against precedents from similar periods.",
    features: [
      {
        title: "Measure the reaction",
        description: "The graph links events to their sources. Event studies use a separate price database to measure how markets moved around each date.",
      },
      {
        title: "Explore possible next moves",
        description: "A game theory model compares the choices available to each side. GeoGraph keeps those hypothetical scenarios separate from the historical record.",
      },
    ],
    stack: ["Python", "Kùzu", "PostgreSQL", "React", "FastAPI"],
  },
  {
    id: "alphaengine",
    name: "AlphaEngine",
    status: "Open source",
    url: "https://pypi.org/project/alphaengine/",
    alt: "AlphaEngine terminal session with the ASCII chart and offline demo commands",
    summary: "An open-source Python library and terminal app for backtesting strategies and spotting overfitting on your own machine.",
    question: "How much of a winning backtest could be luck?",
    detail: "Try several versions of a momentum strategy and the best one can look impressive by chance. AlphaEngine records the trials across runs and uses that history to adjust the winning strategy’s Sharpe ratio.",
    features: [
      {
        title: "Keep future data out",
        description: "A signal function sees only the data available at the time of the decision. The simulation applies trading costs and executes at the next market open.",
      },
      {
        title: "Run it locally",
        description: "Use the Python API in a notebook or run alphaengine demo in a terminal without an account. A study can also be sealed and shared with a team in quantOS.",
      },
    ],
    stack: ["Python", "NumPy", "SciPy"],
  },
];
