import React from "react";
import config from "../config.json";
import {
  BREAK_WEEK,
  RELIEF_WEEK,
  count,
  merchantTable,
  percent,
  projects,
  reasons,
  summarize,
} from "../lib/model.js";
import { AnalystMap } from "../deck/Slides.jsx";

const terms = [
  [
    "Attempt",
    "One request to approve a payment. A customer can make several for the same purchase.",
  ],
  ["Approval by count", "Approved attempts divided by all attempts."],
  ["Approval by value", "Approved money divided by all the money attempted."],
  [
    "Declined value",
    "Money people tried to spend. It is not proven lost sales.",
  ],
  ["Usual level", "A merchant's own rate in the first 24 weeks."],
  [
    "Early warning",
    "Two standard errors from the usual level, adjusted to the number of attempts in the week.",
  ],
  ["Alert", "Three standard errors, or three early warnings in a row."],
  [
    "Contribution",
    "Assumed 6% of recovered purchases. It is a study input, not a market figure.",
  ],
];

export default function Appendix() {
  const s = summarize();
  return (
    <main className="page">
      <header className="page-head">
        <h1>Appendix</h1>
        <p>
          Definitions, data and assumptions, for anyone who wants to check the
          reasoning.
        </p>
      </header>
      <div className="appendix-grid">
        <section className="card">
          <h2>How the data was made</h2>
          <ul className="plain-list">
            <li>
              {count(s.attempts)} attempts from six fictional merchants over 52
              weeks, generated from a fixed seed.
            </li>
            <li>
              Every attempt has exactly one result: approved, or declined for
              one reason.
            </li>
            <li>
              Merchant D has a planted break in week {BREAK_WEEK} and a planted
              partial recovery in week {RELIEF_WEEK}.
            </li>
            <li>
              Rates are always ratios of totals. Averages of merchant rates are
              never used.
            </li>
          </ul>
        </section>
        <section className="card">
          <h2>Decline reasons</h2>
          <dl className="terms-list">
            {reasons.map((reason) => (
              <div key={reason.id}>
                <dt>{reason.name}</dt>
                <dd>
                  {reason.text}. {percent(s[`${reason.id}Share`])} of attempts.
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="card is-wide">
          <h2>Full merchant table</h2>
          <div className="table-scroll" data-scroll>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Merchant</th>
                  <th>Attempts</th>
                  <th>Approved</th>
                  <th>Card details</th>
                  <th>Available balance</th>
                  <th>Risk checks</th>
                  <th>Approval by count</th>
                  <th>Approval by value</th>
                </tr>
              </thead>
              <tbody>
                {merchantTable().map((row) => (
                  <tr key={row.id}>
                    <td>
                      <b>{row.id}</b>
                      {row.name}
                    </td>
                    <td>{count(row.attempts)}</td>
                    <td>{count(row.approved)}</td>
                    <td>{percent(row.detailsShare)}</td>
                    <td>{percent(row.balanceShare)}</td>
                    <td>{percent(row.riskShare)}</td>
                    <td>{percent(row.approvalRate)}</td>
                    <td>{percent(row.valueRate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card is-wide">
          <h2>Project assumptions</h2>
          <div className="table-scroll" data-scroll>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>What it can reach</th>
                  <th>Assumed recovery</th>
                  <th>Confidence</th>
                  <th>Effort</th>
                  <th>Impact index</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                {projects().map((item) => (
                  <tr key={item.id}>
                    <td>
                      <b>{item.rank}</b>
                      {item.name}
                    </td>
                    <td>{item.note}</td>
                    <td>{percent(item.recovery, 0)}</td>
                    <td>{item.confidence.toFixed(1)}</td>
                    <td>{item.effort} sprints</td>
                    <td>{item.impact.toFixed(0)}</td>
                    <td>{item.priority.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card">
          <h2>Terms</h2>
          <dl className="terms-list">
            {terms.map(([term, text]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="card">
          <h2>Before testing a change</h2>
          <ul className="plain-list">
            <li>
              Choose one main measure and the size of change worth detecting.
            </li>
            <li>
              Divide customers, not attempts, so repeats stay in the same group.
            </li>
            <li>
              Fix the end date. Do not stop early because the result looks good.
            </li>
            <li>Count every added attempt, including the ones that fail.</li>
            <li>
              Wait for losses to mature before calling a risk change safe.
            </li>
          </ul>
        </section>
        <section className="card is-wide">
          <h2>Analyst architecture</h2>
          <AnalystMap />
        </section>
        <section className="card is-wide">
          <h2>What was built</h2>
          <p>
            Guilherme Camaratta defined the product strategy and built the
            interface, the data generator, the approval model, the monitoring
            rules, the analyst tools and the local backend. It is an independent
            educational study with fictional data and no link to any company.
          </p>
          <p className="links">
            <a
              className="text-link"
              href={config.repo}
              target="_blank"
              rel="noreferrer"
            >
              Source code
            </a>
            <a
              className="text-link"
              href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
              target="_blank"
              rel="noreferrer"
            >
              Methodology
            </a>
            <a
              className="text-link"
              href={`${config.repo}/blob/main/docs/ARCHITECTURE.md`}
              target="_blank"
              rel="noreferrer"
            >
              Architecture
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
