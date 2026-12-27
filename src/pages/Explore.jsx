import React, { useState } from "react";
import { SlideFit, Tabs } from "../ui/stage.jsx";
import { Slide } from "../deck/Slides.jsx";
import { groups, minutesLabel, slides } from "../deck/slides.js";
import { Sources } from "../App.jsx";

export default function Explore({ navigate }) {
  const [group, setGroup] = useState(groups[0]);
  return (
    <main className="page">
      <header className="page-head">
        <h1>Explore the argument</h1>
        <p>
          Each slide with its conclusion, supporting points and sources. Choose
          a section to read it in depth.
        </p>
      </header>
      <Tabs
        items={groups.map((name) => [name, name])}
        value={group}
        onChange={setGroup}
        label="Sections"
      />
      <div className="explore-list">
        {slides
          .filter((slide) => slide.group === group)
          .map((slide) => (
            <article key={slide.slug} className="card explore-card">
              <div className="explore-stage">
                <SlideFit>
                  <Slide slide={slide} />
                </SlideFit>
              </div>
              <div className="explore-copy">
                <small>
                  Slide {slide.number} of {slides.length},{" "}
                  {minutesLabel(slide.minutes)}
                </small>
                <h2>{slide.title}</h2>
                <ul>
                  {slide.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="button"
                  onClick={() => navigate(`present/${slide.slug}`)}
                >
                  Present this slide
                </button>
                <details>
                  <summary>Sources</summary>
                  <Sources ids={slide.sources} />
                </details>
              </div>
            </article>
          ))}
      </div>
    </main>
  );
}
