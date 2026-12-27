import React, { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Range, Tabs, downloadJson, useCompact } from "../ui/stage.jsx";
import {
  ApprovalTrend,
  PriorityMap,
  ReasonLegend,
  SplitBar,
  reasonTone,
} from "../ui/charts.jsx";
import { MerchantTable } from "../deck/Slides.jsx";
import {
  byPeriod,
  count,
  merchants,
  money,
  percent,
  points,
  preventionScenario,
  projects,
  reasons,
  scenarioDefaults,
  select,
  summarize,
} from "../lib/model.js";

const tabs = [
  ["overview", "Operation overview"],
  ["segments", "Segment explorer"],
  ["prevention", "Prevention scenario"],
  ["projects", "Compare projects"],
];
const Toggle = ({ items, value, onChange, label }) => (
  <div className="toggle" role="group" aria-label={label}>
    {items.map(([id, text]) => (
      <button
        type="button"
        key={id}
        aria-pressed={value === id}
        onClick={() => onChange(id)}
      >
        {text}
      </button>
    ))}
  </div>
);
const Fact = ({ label, value, detail, tone = "" }) => (
  <div className={`fact ${tone}`}>
    <dt>{label}</dt>
    <dd>{value}</dd>
    {detail && <small>{detail}</small>}
  </div>
);
const reasonParts = (s, key) =>
  reasons.map((reason) => ({
    id: reason.id,
    name: reason.name,
    short: reason.id === "risk" ? "Risk" : undefined,
    tone: reasonTone[reason.id],
    value: s[key === "value" ? `${reason.id}Value` : reason.id],
  }));

function Overview({ navigate }) {
  const [measure, setMeasure] = useState("approvalRate");
  const s = summarize();
  return (
    <section className="card">
      <dl className="facts">
        <Fact label="Attempts" value={count(s.attempts)} />
        <Fact label="Approval by count" value={percent(s.approvalRate)} />
        <Fact label="Approval by value" value={percent(s.valueRate)} />
        <Fact label="Declined value" value={money(s.declinedValue)} />
      </dl>
      <div className="card-head">
        <h2>Approval over time</h2>
        <Toggle
          label="Measure"
          value={measure}
          onChange={setMeasure}
          items={[
            ["approvalRate", "By count"],
            ["valueRate", "By value"],
          ]}
        />
      </div>
      <ApprovalTrend measure={measure} compact={useCompact()} />
      <div className="card-head">
        <h2>Declines by reason</h2>
        <ReasonLegend />
      </div>
      <div className="split-pair">
        <div>
          <p>By count, {count(s.declined)} declines</p>
          <SplitBar label="Declines by count" parts={reasonParts(s)} />
        </div>
        <div>
          <p>By value, {money(s.declinedValue)}</p>
          <SplitBar label="Declines by value" parts={reasonParts(s, "value")} />
        </div>
      </div>
      <div className="card-head">
        <h2>Six merchants side by side</h2>
        <p>Choose a merchant to see its details.</p>
      </div>
      <div className="table-scroll" data-scroll>
        <MerchantTable onSelect={(id) => navigate(`lab/segments-${id}`)} />
      </div>
    </section>
  );
}

function Segments({ initial = "D" }) {
  const [merchant, setMerchant] = useState(initial);
  const [period, setPeriod] = useState(null);
  const grid = useMemo(
    () => merchants.map((item) => ({ ...item, periods: byPeriod(item.id) })),
    [],
  );
  const range = period ? { from: period * 4 - 3, to: period * 4 } : {};
  const s = summarize(select({ merchant, ...range }));
  const rest = summarize(
    select(range).filter(
      (row) => merchant === "all" || row.merchant !== merchant,
    ),
  );
  const shade = (rate) =>
    Math.min(6, Math.max(0, Math.round((0.93 - rate) / 0.03)));
  const name =
    merchant === "all"
      ? "All merchants"
      : `Merchant ${merchant}, ${merchants.find((item) => item.id === merchant).name}`;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Approval by merchant and period</h2>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            setMerchant("all");
            setPeriod(null);
          }}
        >
          <RotateCcw size={15} />
          Clear selection
        </button>
      </div>
      <p className="lead">
        Darker cells mean lower approval. Choose a cell, a merchant or a period
        to filter everything below.
      </p>
      <div className="table-scroll" data-scroll>
        <table className="heat">
          <thead>
            <tr>
              <th>Merchant</th>
              {Array.from({ length: 13 }, (_, index) => (
                <th key={index}>
                  <button
                    type="button"
                    aria-pressed={period === index + 1}
                    onClick={() =>
                      setPeriod(period === index + 1 ? null : index + 1)
                    }
                  >
                    {index + 1}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((item) => (
              <tr key={item.id}>
                <th>
                  <button
                    type="button"
                    aria-pressed={merchant === item.id}
                    onClick={() =>
                      setMerchant(merchant === item.id ? "all" : item.id)
                    }
                  >
                    <b>{item.id}</b>
                    {item.name}
                  </button>
                </th>
                {item.periods.map((cell) => (
                  <td key={cell.period}>
                    <button
                      type="button"
                      className={`heat-${shade(cell.approvalRate)} ${merchant === item.id && period === cell.period ? "is-active" : ""}`}
                      aria-label={`Merchant ${item.id}, period ${cell.period}: ${percent(cell.approvalRate)}`}
                      onClick={() => {
                        setMerchant(item.id);
                        setPeriod(cell.period);
                      }}
                    >
                      {(cell.approvalRate * 100).toFixed(0)}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card-head">
        <h2>{name}</h2>
        <p>
          {period
            ? `Period ${period}, weeks ${range.from} to ${range.to}`
            : "All 52 weeks"}
        </p>
      </div>
      <dl className="facts">
        <Fact label="Attempts" value={count(s.attempts)} />
        <Fact
          label="Approval by count"
          value={percent(s.approvalRate)}
          detail={
            merchant === "all"
              ? ""
              : `${points(s.approvalRate - rest.approvalRate)} against the others`
          }
        />
        <Fact label="Approval by value" value={percent(s.valueRate)} />
        <Fact
          label="Declined value"
          value={money(s.declinedValue)}
          detail={`Average purchase ${money(s.averageValue)}`}
        />
      </dl>
      <div className="card-head">
        <h3>Why attempts were declined</h3>
        <ReasonLegend />
      </div>
      <ul className="reason-rows">
        {reasons.map((reason) => (
          <li key={reason.id}>
            <span>
              <b>{reason.name}</b>
              {reason.text}
            </span>
            <i>
              <em
                className={`seg--${reasonTone[reason.id]}`}
                style={{
                  width: `${Math.min(100, (s[`${reason.id}Share`] / 0.22) * 100)}%`,
                }}
              />
            </i>
            <strong>{percent(s[`${reason.id}Share`])}</strong>
            <small>
              {count(s[reason.id])} declines, {money(s[`${reason.id}Value`])}
            </small>
          </li>
        ))}
      </ul>
      <p className="hint">
        Shares use all attempts in the selection. The table shows where to look.
        It does not show why something happened.
      </p>
    </section>
  );
}

function Prevention() {
  const [state, setState] = useState({ ...scenarioDefaults, merchant: "all" });
  const { merchant, ...inputs } = state;
  const r = preventionScenario(inputs, select({ merchant }));
  const set = (key) => (value) => setState({ ...state, [key]: value });
  return (
    <section className="card">
      <div className="card-head">
        <h2>What if some declines were prevented?</h2>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => setState({ ...scenarioDefaults, merchant: "all" })}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
      <p className="lead">
        Attempts stay exactly the same. The scenario moves some declines to
        approvals and never adds new tries.
      </p>
      <div className="lab-grid">
        <div className="lab-controls">
          <label className="field">
            Merchant
            <select
              value={merchant}
              onChange={(event) => set("merchant")(event.target.value)}
            >
              <option value="all">All merchants</option>
              {merchants.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}, {item.name}
                </option>
              ))}
            </select>
          </label>
          <Range
            label="Eligible declines reached"
            value={state.coverage}
            display={`${state.coverage}%`}
            onChange={set("coverage")}
            help="How many of the declines the action can act on."
          />
          <Range
            label="Success on card details"
            value={state.details}
            display={`${state.details}%`}
            onChange={set("details")}
          />
          <Range
            label="Success on available credit"
            value={state.credit}
            display={`${state.credit}%`}
            onChange={set("credit")}
          />
          <Range
            label="Success on risk checks"
            value={state.risk}
            max={30}
            display={`${state.risk}%`}
            onChange={set("risk")}
            help="Leave at zero unless outcomes are confirmed."
          />
        </div>
        <div>
          <div className="before-after">
            <div>
              <small>Approval today</small>
              <strong>{percent(r.base.approvalRate)}</strong>
            </div>
            <div className="is-after">
              <small>In this scenario</small>
              <strong>{percent(r.approvalRate)}</strong>
              <span>{points(r.approvalRate - r.base.approvalRate)}</span>
            </div>
          </div>
          <SplitBar
            label="All attempts after the scenario"
            parts={[
              {
                id: "ok",
                name: "Approved",
                tone: "g3",
                value: r.base.approved,
              },
              {
                id: "new",
                name: "Recovered",
                short: "Recovered",
                tone: "blue",
                value: Math.max(1, r.approvals),
              },
              { id: "no", name: "Declined", tone: "g4", value: r.remaining },
            ]}
          />
          <ul className="legend">
            <li>
              <i className="seg--g3" />
              Approved today
            </li>
            <li>
              <i className="seg--blue" />
              Recovered in this scenario
            </li>
            <li>
              <i className="seg--g4" />
              Still declined
            </li>
          </ul>
          <dl className="facts facts--3">
            <Fact
              label="More approvals"
              value={count(r.approvals)}
              detail="Same attempts"
            />
            <Fact
              label="Recovered purchases"
              value={money(r.value)}
              detail="Over 52 weeks"
            />
            <Fact
              label="Assumed contribution"
              value={money(r.contribution)}
              detail="At a 6% margin"
            />
          </dl>
          <p className="hint">
            {state.risk > 0
              ? "Approving attempts that risk checks stopped can increase fraud losses. This scenario does not calculate them."
              : "Risk rules stay unchanged in this scenario."}{" "}
            These are assumptions, not a forecast.
          </p>
          <button
            type="button"
            className="button button--quiet"
            onClick={() =>
              downloadJson(
                {
                  provenance: "synthetic scenario, not a forecast",
                  inputs: state,
                  result: r,
                },
                "prevention-scenario.json",
              )
            }
          >
            <Download size={15} />
            Download this scenario
          </button>
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const list = projects();
  const [chosen, setChosen] = useState(
    list.filter((item) => item.term === "short").map((item) => item.id),
  );
  const picked = list.filter((item) => chosen.includes(item.id));
  const add = (key) => picked.reduce((sum, item) => sum + item[key], 0);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Impact against effort</h2>
      </div>
      <div className="chart-scroll" data-scroll>
        <PriorityMap />
      </div>
      <div className="card-head">
        <h2>Build your own plan</h2>
        <p>Select projects to add them up.</p>
      </div>
      <div className="table-scroll" data-scroll>
        <table className="data-table">
          <thead>
            <tr>
              <th>Include</th>
              <th>Project</th>
              <th>Merchant</th>
              <th>Approval gain</th>
              <th>Contribution a year</th>
              <th>Build cost</th>
              <th>Payback</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr
                key={item.id}
                className={chosen.includes(item.id) ? "is-focus" : ""}
              >
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Include ${item.name}`}
                    checked={chosen.includes(item.id)}
                    onChange={() =>
                      setChosen(
                        chosen.includes(item.id)
                          ? chosen.filter((id) => id !== item.id)
                          : [...chosen, item.id],
                      )
                    }
                  />
                </td>
                <td>
                  <b>{item.rank}</b>
                  {item.name}
                </td>
                <td>{item.merchant}</td>
                <td>{points(item.points, 2)}</td>
                <td>{money(item.contribution)}</td>
                <td>{money(item.cost)}</td>
                <td>{Math.round(item.payback)} months</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="facts">
        <Fact label="Approval gain" value={points(add("points"), 2)} />
        <Fact label="Contribution a year" value={money(add("contribution"))} />
        <Fact
          label="Build cost"
          value={money(add("cost"))}
          detail={`${add("effort")} sprints`}
        />
        <Fact
          label="Payback"
          value={
            picked.length
              ? `${Math.round((add("cost") / add("contribution")) * 12)} months`
              : "Nothing selected"
          }
        />
      </dl>
      <p className="hint">
        Gains use fixed recovery assumptions. Merchant D declines are divided
        between the first two projects, so they can be added without counting
        twice.
      </p>
    </section>
  );
}

export default function Lab({ navigate, detail = "" }) {
  const [section, merchant] = detail.split("-");
  const active = tabs.some(([id]) => id === section) ? section : "overview";
  return (
    <main className="page">
      <header className="page-head">
        <h1>Approval lab</h1>
        <p>
          See the whole operation, look inside each merchant, then test how much
          prevention could change the result.
        </p>
      </header>
      <Tabs
        items={tabs}
        value={active}
        onChange={(id) => navigate(`lab/${id}`)}
        label="Lab sections"
      />
      {active === "overview" && <Overview navigate={navigate} />}
      {active === "segments" && (
        <Segments key={merchant} initial={merchant || "D"} />
      )}
      {active === "prevention" && <Prevention />}
      {active === "projects" && <Compare />}
    </main>
  );
}
