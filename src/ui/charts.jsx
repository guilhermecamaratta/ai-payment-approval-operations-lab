import React, { useState } from "react";
import { mark, useHint } from "./hint.jsx";
import {
  periodHint,
  phaseBarHint,
  projectHint,
  weekHint,
} from "../deck/hints.js";
import {
  BREAK_WEEK,
  byPeriod,
  focusStory,
  percent,
  projects,
  reasons,
} from "../lib/model.js";

const scale = (domain, range) => (value) =>
  range[0] +
  ((value - domain[0]) / (domain[1] - domain[0])) * (range[1] - range[0]);
const breakPeriod = Math.ceil(BREAK_WEEK / 4);

// Three lines, all named at their ends. The band marks when the change started.
export function ApprovalTrend({
  measure = "approvalRate",
  height = 360,
  compact = false,
}) {
  const lines = [
    { id: "peers", name: "Other merchants", rows: byPeriod("peers") },
    { id: "all", name: "All merchants", rows: byPeriod("all") },
    { id: "D", name: "Merchant D", rows: byPeriod("D") },
  ];
  const bind = useHint();
  const [active, setActive] = useState(null);
  const width = compact ? 440 : 780;
  const values = lines.flatMap((line) => line.rows.map((row) => row[measure]));
  const low = Math.floor(Math.min(...values) * 20) / 20;
  const high = Math.ceil(Math.max(...values) * 20) / 20;
  const x = scale([1, 13], [52, width - (compact ? 146 : 176)]);
  const y = scale([low, high], [height - 34, 44]);
  const ticks = [];
  for (let tick = low; tick <= high + 0.001; tick += 0.05) ticks.push(tick);
  const at = active ?? 13;
  return (
    <figure className="chart">
      <div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label={`Approval by four-week period. Merchant D moves from ${percent(lines[2].rows[0][measure])} to ${percent(lines[2].rows[12][measure])}.`}
          onMouseLeave={() => setActive(null)}
        >
          <rect
            x={x(breakPeriod) - 14}
            y="8"
            width={x(13) - x(breakPeriod) + 20}
            height={height - 42}
            className="band"
          />
          <text x={x(breakPeriod) - 4} y="28" className="band-label">
            From week {BREAK_WEEK}
          </text>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1="52"
                x2={x(13) + 6}
                y1={y(tick)}
                y2={y(tick)}
                className="grid"
              />
              <text x="42" y={y(tick) + 5} textAnchor="end" className="tick">
                {Math.round(tick * 100)}%
              </text>
            </g>
          ))}
          {Array.from({ length: 13 }, (_, index) => (
            <text
              key={index}
              x={x(index + 1)}
              y={height - 8}
              textAnchor="middle"
              className={`tick ${at === index + 1 && active ? "tick--on" : ""}`}
            >
              {compact && index % 3 ? "" : index + 1}
            </text>
          ))}
          {active && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1="12"
              y2={height - 34}
              className="cursor"
            />
          )}
          {lines.map((line) => (
            <g key={line.id} className={`line line--${line.id}`}>
              <polyline
                pathLength="1"
                className="draw"
                points={line.rows
                  .map((row) => `${x(row.period)},${y(row[measure])}`)
                  .join(" ")}
              />
              <circle cx={x(at)} cy={y(line.rows[at - 1][measure])} r="5.5" />
              <text
                x={x(13) + 18}
                y={
                  y(line.rows[12][measure]) -
                  2 +
                  (line.id === "all" ? 8 : line.id === "peers" ? -8 : 0)
                }
                className="line-name"
              >
                {line.name}
              </text>
              <text
                x={x(13) + 18}
                y={
                  y(line.rows[12][measure]) +
                  16 +
                  (line.id === "all" ? 8 : line.id === "peers" ? -8 : 0)
                }
                className="line-value"
              >
                {percent(line.rows[at - 1][measure])}
              </text>
            </g>
          ))}
          {Array.from({ length: 13 }, (_, index) => (
            <rect
              key={index}
              x={x(index + 1) - (x(2) - x(1)) / 2}
              y="0"
              width={x(2) - x(1)}
              height={height}
              className="hit"
              {...mark(bind, periodHint(index + 1, lines, measure), () =>
                setActive(index + 1),
              )}
            />
          ))}
        </svg>
      </div>
      <figcaption>
        {active
          ? `Period ${active}: ${lines.map((line) => `${line.name} ${percent(line.rows[active - 1][measure])}`).join(", ")}`
          : "Thirteen periods of four weeks. Point at a period to read its values."}
      </figcaption>
    </figure>
  );
}

export function SplitBar({ parts, label, focus }) {
  const bind = useHint();
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <div
      className="split"
      role="group"
      aria-label={`${label}: ${parts.map((part) => `${part.name} ${percent(part.value / total, 0)}`).join(", ")}`}
    >
      {parts.map((part) => (
        <span
          key={part.id}
          className={`seg seg--${part.tone} ${part.id === focus ? "is-focus" : ""}`}
          style={{ width: `${(part.value / total) * 100}%` }}
          {...bind(part.hint)}
        >
          {part.value / total > 0.07 && (
            <b>
              {part.short ?? <span className="seg-name">{part.name}</span>}
              {part.value / total > 0.16 &&
                ` ${percent(part.value / total, 0)}`}
            </b>
          )}
        </span>
      ))}
    </div>
  );
}
export const reasonTone = { details: "blue", credit: "amber", risk: "teal" };
export const ReasonLegend = () => (
  <ul className="legend">
    {reasons.map((reason) => (
      <li key={reason.id}>
        <i className={`seg--${reasonTone[reason.id]}`} />
        {reason.name}
      </li>
    ))}
  </ul>
);

export function PhaseBars() {
  const bind = useHint();
  const rows = byPeriod("D");
  const story = focusStory();
  const x = scale([1, 13], [80, 700]);
  const y = scale([0, 0.21], [472, 24]);
  const phase = (period) =>
    period < breakPeriod ? "before" : period <= 10 ? "during" : "after";
  return (
    <svg
      className="phase"
      viewBox="0 0 760 520"
      role="group"
      aria-label="Share of merchant D attempts declined for card details, by four-week period"
    >
      {[0, 0.05, 0.1, 0.15, 0.2].map((tick) => (
        <g key={tick}>
          <line x1="52" x2="730" y1={y(tick)} y2={y(tick)} className="grid" />
          <text x="42" y={y(tick) + 5} textAnchor="end" className="tick">
            {Math.round(tick * 100)}%
          </text>
        </g>
      ))}
      {rows.map((row) => (
        <g key={row.period} {...mark(bind, phaseBarHint(row))}>
          <rect
            x={x(row.period) - 25}
            y="20"
            width="50"
            height="480"
            className="hit"
          />
          <path
            d={`M${x(row.period) - 16},${y(0)} V${y(row.detailsShare) + 5} q0,-5 5,-5 h22 q5,0 5,5 V${y(0)} Z`}
            className={`bar bar--${phase(row.period)}`}
          />
          {[1, 7, 9, 13].includes(row.period) && (
            <text
              x={x(row.period)}
              y={y(row.detailsShare) - 9}
              textAnchor="middle"
              className="bar-value"
            >
              {percent(row.detailsShare)}
            </text>
          )}
          <text x={x(row.period)} y="494" textAnchor="middle" className="tick">
            {row.period}
          </text>
        </g>
      ))}
      <line
        x1="52"
        x2="730"
        y1={y(story.year.peers.detailsShare)}
        y2={y(story.year.peers.detailsShare)}
        className="peer-line"
      />
      <text
        x="56"
        y={y(story.year.peers.detailsShare) - 7}
        className="peer-label"
      >
        Other merchants {percent(story.year.peers.detailsShare)}
      </text>
      <text x="391" y="516" textAnchor="middle" className="tick">
        Four-week period
      </text>
    </svg>
  );
}

export function PriorityMap() {
  const bind = useHint();
  const list = projects();
  const x = scale([0, 7.4], [70, 1250]);
  const y = scale([0, 100], [308, 14]);
  const place = {
    route: [-30, -2, "end"],
    refresh: [30, -2, "start"],
    timing: [30, 2, "start"],
    reminder: [30, 10, "start"],
    split: [30, -2, "start"],
    rules: [30, 8, "start"],
  };
  return (
    <svg
      className="priority-map"
      viewBox="0 0 1290 356"
      role="group"
      aria-label="Impact index against sprints of effort for six projects"
    >
      {[0, 25, 50, 75, 100].map((tick) => (
        <g key={tick}>
          <line x1="70" x2="1250" y1={y(tick)} y2={y(tick)} className="grid" />
          <text x="58" y={y(tick) + 5} textAnchor="end" className="tick">
            {tick}
          </text>
        </g>
      ))}
      <line x1={x(0)} y1={y(0)} x2={x(7.4)} y2={y(98)} className="cursor" />
      <text x={x(7.4)} y={y(80)} textAnchor="end" className="tick">
        Same priority along the line
      </text>
      {[1, 2, 3, 4, 5, 6].map((tick) => (
        <text
          key={tick}
          x={x(tick)}
          y="330"
          textAnchor="middle"
          className="tick"
        >
          {tick}
        </text>
      ))}
      <text x="660" y="353" textAnchor="middle" className="axis">
        Effort, in team sprints
      </text>
      <text
        x="16"
        y="160"
        textAnchor="middle"
        transform="rotate(-90 16 160)"
        className="axis"
      >
        Impact index
      </text>
      {list.map((project) => {
        const [dx, dy, anchor] = place[project.id];
        return (
          <g
            key={project.id}
            className={`mark mark--${project.term}`}
            {...mark(bind, projectHint(project))}
          >
            <circle cx={x(project.effort)} cy={y(project.impact)} r="21" />
            <text
              x={x(project.effort)}
              y={y(project.impact) + 6}
              textAnchor="middle"
              className="mark-rank"
            >
              {project.rank}
            </text>
            <text
              x={x(project.effort) + dx}
              y={y(project.impact) + dy}
              textAnchor={anchor}
              className="mark-name"
            >
              {project.name}
            </text>
            <text
              x={x(project.effort) + dx}
              y={y(project.impact) + dy + 18}
              textAnchor={anchor}
              className="tick"
            >
              Priority {project.priority.toFixed(1)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ControlChart({ chart, week, onWeek, compact = false }) {
  const bind = useHint();
  const visible = chart.weeks.filter((item) => item.week <= week);
  const all = chart.weeks.flatMap((item) => [
    item.rate,
    item.limit,
    chart.center,
  ]);
  const pad = (Math.max(...all) - Math.min(...all)) * 0.14;
  const low = Math.max(0, Math.min(...all) - pad);
  const high = Math.min(1, Math.max(...all) + pad);
  const right = compact ? 424 : 800;
  const x = scale([1, 52], [compact ? 46 : 58, right]);
  const y = scale([low, high], [300, 18]);
  const path = (key) =>
    chart.weeks.map((item) => `${x(item.week)},${y(item[key])}`).join(" ");
  const ticks = Array.from(
    { length: 5 },
    (_, index) => low + ((high - low) * index) / 4,
  );
  const weekProps = (item) =>
    item.week <= week ? mark(bind, weekHint(item, chart)) : {};
  return (
    <svg
      className="control"
      viewBox={`0 0 ${right + 30} 344`}
      role="group"
      aria-label={`Weekly ${chart.name} for merchant ${chart.merchant}, up to week ${week}`}
    >
      <rect
        x={x(1)}
        y="12"
        width={x(24) - x(1)}
        height="288"
        className="baseline"
      />
      <text x={x(1) + 10} y="32" className="tick">
        {compact ? "Baseline" : "Baseline, weeks 1 to 24"}
      </text>
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={x(1)}
            x2={right}
            y1={y(tick)}
            y2={y(tick)}
            className="grid"
          />
          <text x={x(1) - 10} y={y(tick) + 5} textAnchor="end" className="tick">
            {percent(tick, 0)}
          </text>
        </g>
      ))}
      <line
        x1={x(1)}
        x2={x(52)}
        y1={y(chart.center)}
        y2={y(chart.center)}
        className="center-line"
      />
      <polyline points={path("warning")} className="warn-line" />
      <polyline points={path("limit")} className="limit-line" />
      <polyline
        points={visible
          .map((item) => `${x(item.week)},${y(item.rate)}`)
          .join(" ")}
        className="observed"
      />
      {visible.map((item) => (
        <circle
          key={item.week}
          cx={x(item.week)}
          cy={y(item.rate)}
          r={item.status === "alert" ? 5.5 : 3.5}
          className={`dot dot--${item.status}`}
        />
      ))}
      {(compact ? [1, 16, 32, 48] : [1, 8, 16, 24, 32, 40, 48]).map((tick) => (
        <text
          key={tick}
          x={x(tick)}
          y="322"
          textAnchor="middle"
          className="tick"
        >
          {tick}
        </text>
      ))}
      <text x={(x(1) + right) / 2} y="341" textAnchor="middle" className="axis">
        Week
      </text>
      {onWeek &&
        chart.weeks
          .filter((item) => item.week > 24)
          .map((item) => (
            <rect
              key={item.week}
              x={x(item.week) - (x(2) - x(1)) / 2}
              y="10"
              width={x(2) - x(1)}
              height="292"
              className="hit"
              {...weekProps(item)}
              onClick={() => onWeek(item.week)}
            />
          ))}
    </svg>
  );
}
