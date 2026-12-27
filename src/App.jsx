import React, { useCallback, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  FileDown,
  FlaskConical,
  Info,
  LayoutList,
  List,
  Maximize2,
  Minimize2,
  MonitorPlay,
  NotebookText,
  Radar,
} from "lucide-react";
import config from "./config.json";
import {
  Drawer,
  SlideFit,
  useActiveInView,
  useFullscreen,
  useHashRoute,
  useSlideControls,
  useStageWidth,
  PointerTip,
  ZoomButton,
} from "./ui/stage.jsx";
import { AboutBody, ContextStrip, about } from "./ui/about.jsx";
import { HintProvider } from "./ui/hint.jsx";
import { Slide } from "./deck/Slides.jsx";
import { minutesLabel, slides, sources, totalMinutes } from "./deck/slides.js";
import Explore from "./pages/Explore.jsx";
import Lab from "./pages/Lab.jsx";
import Monitoring from "./pages/Monitoring.jsx";
import Appendix from "./pages/Appendix.jsx";
import Analyst from "./pages/Analyst.jsx";

export const pdfUrl = `${config.repo}/raw/refs/heads/main/docs/presentation.pdf`;
const modes = [
  ["present", "Present", MonitorPlay],
  ["explore", "Explore", LayoutList],
  ["lab", "Approval lab", FlaskConical],
  ["monitoring", "Monitoring", Radar],
  ["appendix", "Appendix", BookOpen],
];
const aliases = { workflow: "monitoring", agent: "analyst", notes: "appendix" };
function parseRoute(hash) {
  const [head, detail] = hash.split("/");
  const mode = aliases[head] || head;
  if (mode === "print" || mode === "analyst") return { mode };
  if (mode !== "present" && modes.some(([id]) => id === mode))
    return { mode, detail };
  return {
    mode: "present",
    index: Math.max(
      0,
      slides.findIndex((slide) => slide.slug === detail),
    ),
  };
}

export const Sources = ({ ids }) => (
  <div className="source-list">
    {ids.map((id) => (
      <article key={id}>
        <small>{sources[id].kind}</small>
        <h3>{sources[id].title}</h3>
        <p>{sources[id].text}</p>
        <p className="source-limit">Limit: {sources[id].limit}</p>
      </article>
    ))}
  </div>
);

function Present({ index, navigate }) {
  const slide = slides[index];
  const [panel, setPanel] = useState("");
  const [notes, setNotes] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const slot = useRef(null);
  const stage = useRef(null);
  const [fullscreen, toggleFullscreen] = useFullscreen(stage);
  const width = useStageWidth(slot, [notes]);
  const elapsed = slides
    .slice(0, index + 1)
    .reduce((sum, item) => sum + item.minutes, 0);
  const go = useCallback(
    (step) => {
      const next = Math.min(Math.max(index + step, 0), slides.length - 1);
      if (next !== index) navigate(`present/${slides[next].slug}`);
    },
    [index, navigate],
  );
  const controls = useSlideControls({
    go,
    blocked: Boolean(panel),
    onEscape: () => setNotes(false),
  });
  return (
    <main className="present">
      <ContextStrip onOpen={() => setPanel("about")} />
      <div className={`present-row ${notes ? "has-notes" : ""}`}>
        <div className="stage-slot" ref={slot}>
          <div
            className={`stage ${fullscreen ? "is-fullscreen" : ""} ${zoomed ? "is-zoomed" : ""}`}
            data-scroll={zoomed ? "" : undefined}
            ref={stage}
            {...controls}
            style={!fullscreen && width ? { width } : undefined}
          >
            <SlideFit key={`${slide.slug}-${fullscreen}`} contain={fullscreen}>
              <Slide slide={slide} />
            </SlideFit>
            {fullscreen && (
              <div className="stage-float">
                <button
                  type="button"
                  aria-label="Previous slide"
                  disabled={index === 0}
                  onClick={() => go(-1)}
                >
                  <ArrowLeft size={18} />
                </button>
                <span>
                  {index + 1} of {slides.length}
                </span>
                <button
                  type="button"
                  aria-label="Next slide"
                  disabled={index === slides.length - 1}
                  onClick={() => go(1)}
                >
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Exit fullscreen"
                  onClick={toggleFullscreen}
                >
                  <Minimize2 size={18} />
                </button>
              </div>
            )}
          </div>
          <ZoomButton zoomed={zoomed} onToggle={() => setZoomed(!zoomed)} />
        </div>
        {notes && (
          <aside className="notes">
            <small>Speaker notes, slide {slide.number}</small>
            <h2>{slide.group}</h2>
            <p>{slide.notes}</p>
            <dl>
              <div>
                <dt>This slide</dt>
                <dd>{minutesLabel(slide.minutes)}</dd>
              </div>
              <div>
                <dt>Total so far</dt>
                <dd>
                  {minutesLabel(elapsed)} of {minutesLabel(totalMinutes)}
                </dd>
              </div>
            </dl>
          </aside>
        )}
      </div>
      <section className="reading" aria-label="Slide text">
        <h1>{slide.title}</h1>
        <ul>
          {slide.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
      <footer className="present-foot">
        <div>
          <button type="button" onClick={() => go(-1)} disabled={index === 0}>
            <ArrowLeft size={17} />
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={index === slides.length - 1}
          >
            <span>Next</span>
            <ArrowRight size={17} />
          </button>
        </div>
        <div className="progress">
          <i>
            <em style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
          </i>
          <small aria-live="polite">
            Slide {index + 1} of {slides.length}, {minutesLabel(elapsed)} of{" "}
            {minutesLabel(totalMinutes)}
            <PointerTip />
          </small>
        </div>
        <div>
          <button
            type="button"
            aria-pressed={notes}
            onClick={() => setNotes(!notes)}
          >
            <NotebookText size={17} />
            <span>Notes</span>
          </button>
          <button type="button" onClick={() => setPanel("sources")}>
            <Info size={17} />
            <span>Sources</span>
          </button>
          <button type="button" onClick={() => setPanel("index")}>
            <List size={17} />
            <span>Index</span>
          </button>
          <button type="button" onClick={toggleFullscreen}>
            <Maximize2 size={17} />
            <span>Fullscreen</span>
          </button>
        </div>
      </footer>
      {panel === "about" && (
        <Drawer
          title={config.shortName}
          kicker={about.segment}
          onClose={() => setPanel("")}
        >
          <AboutBody />
        </Drawer>
      )}
      {panel === "index" && (
        <Drawer
          title="Slide index"
          kicker={`${slides.length} slides, about ${minutesLabel(totalMinutes)}`}
          onClose={() => setPanel("")}
        >
          <ol className="index-list">
            {slides.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className={item === slide ? "is-active" : ""}
                  onClick={() => {
                    navigate(`present/${item.slug}`);
                    setPanel("");
                  }}
                >
                  <span>{item.number}</span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.group}, {minutesLabel(item.minutes)}
                  </small>
                </button>
              </li>
            ))}
          </ol>
        </Drawer>
      )}
      {panel === "sources" && (
        <Drawer
          title={`Sources for slide ${slide.number}`}
          kicker="Evidence and limits"
          onClose={() => setPanel("")}
        >
          <Sources ids={slide.sources} />
          <p className="drawer-note">
            All data is synthetic. No real company is represented and no
            commercial result is claimed.
          </p>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
            target="_blank"
            rel="noreferrer"
          >
            Read the full methodology
          </a>
        </Drawer>
      )}
    </main>
  );
}

const Print = () => (
  <main className="print">
    {slides.map((slide) => (
      <section key={slide.slug} className="print-page">
        <SlideFit fixed>
          <Slide slide={slide} />
        </SlideFit>
      </section>
    ))}
  </main>
);

export default function App() {
  const [route, navigate] = useHashRoute(parseRoute);
  const [asking, setAsking] = useState(false);
  const row = useActiveInView(route.mode);
  if (route.mode === "print") return <Print />;
  const Page = {
    explore: Explore,
    lab: Lab,
    monitoring: Monitoring,
    appendix: Appendix,
    analyst: Analyst,
  }[route.mode];
  return (
    <HintProvider>
      <div className={`app app--${route.mode}`}>
        <header className="topbar">
          <button
            type="button"
            className="brand"
            onClick={() => navigate("present")}
            aria-label="Go to the first slide"
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 21h5l4-11 6 15 4-9h5" />
            </svg>
            <span>
              <strong>{config.shortName}</strong>
              <small>{about.brandLine}</small>
            </span>
          </button>
          <nav className="mode-nav" aria-label="Main navigation" ref={row}>
            {modes.map(([id, label, Icon]) => (
              <button
                type="button"
                key={id}
                className={route.mode === id ? "is-active" : ""}
                aria-current={route.mode === id ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="topbar-actions">
            <a
              className="round-link"
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the presentation PDF"
              title="Presentation PDF"
            >
              <FileDown size={18} />
            </a>
            <button
              type="button"
              className="ask-button"
              onClick={() =>
                route.mode === "analyst"
                  ? document.getElementById("question")?.focus()
                  : setAsking(true)
              }
            >
              <Bot size={18} />
              <span>Ask the analyst</span>
            </button>
          </div>
        </header>
        {route.mode === "present" ? (
          <Present index={route.index} navigate={navigate} />
        ) : (
          <Page navigate={navigate} detail={route.detail} />
        )}
        {route.mode !== "present" && (
          <footer className="page-foot">
            <span>
              Product, design, frontend and backend by Guilherme Camaratta
            </span>
            <span>
              Independent educational study. Synthetic data, no affiliation with
              any company.
            </span>
          </footer>
        )}
        {asking && (
          <Drawer
            title="Ask the analyst"
            kicker="Answers from this study only"
            onClose={() => setAsking(false)}
          >
            <Analyst panel />
          </Drawer>
        )}
      </div>
    </HintProvider>
  );
}
