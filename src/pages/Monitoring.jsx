import React, { useState } from "react";
import { Check, CircleCheck, Eye, TriangleAlert } from "lucide-react";
import { Range, useCompact } from "../ui/stage.jsx";
import { ControlChart } from "../ui/charts.jsx";
import {
  controlChart,
  count,
  merchants,
  metrics,
  money,
  monitoringBoard,
  percent,
  points,
  summarize,
  select,
} from "../lib/model.js";

const statusText = { alert: "Alert", watch: "On watch", normal: "Normal" };
const StatusIcon = ({ status }) =>
  status === "alert" ? (
    <TriangleAlert size={17} />
  ) : status === "watch" ? (
    <Eye size={17} />
  ) : (
    <CircleCheck size={17} />
  );
const Status = ({ status }) => (
  <span className={`status status--${status}`}>
    <StatusIcon status={status} />
    {statusText[status]}
  </span>
);

const checks = [
  ["merchant", "Merchant", "Releases, billing rules and saved-card age"],
  ["processor", "Payment processor", "Routes, message fields and retries"],
  ["issuer", "Card issuer", "Response codes and validation rules"],
  ["network", "Card network", "Service notices and update coverage"],
];
const stages = ["Detect", "Assign", "Act", "Inform", "Review"];
function CaseFlow({ merchant, week, opened }) {
  const [stage, setStage] = useState(1);
  const [checked, setChecked] = useState([]);
  const [owner, setOwner] = useState("");
  const [action, setAction] = useState("");
  const [informed, setInformed] = useState(false);
  const [evidence, setEvidence] = useState([]);
  const done = stage > 4;
  const ready = [
    true,
    checked.length === checks.length && owner,
    action,
    informed,
    evidence.length === 3,
  ][stage];
  const flip = (list, set, id) =>
    set(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  const reset = () => {
    setStage(1);
    setChecked([]);
    setOwner("");
    setAction("");
    setInformed(false);
    setEvidence([]);
  };
  return (
    <section className="card case">
      <div className="card-head">
        <h2>Follow the case, merchant {merchant}</h2>
        <p>Local simulation. Nothing is sent or saved.</p>
      </div>
      <dl className="facts">
        <div className="fact">
          <dt>Opened</dt>
          <dd>Week {opened}</dd>
        </div>
        <div className="fact">
          <dt>Replay date</dt>
          <dd>Week {week}</dd>
        </div>
        <div className="fact">
          <dt>Owner due</dt>
          <dd>2 working days</dd>
        </div>
        <div className="fact">
          <dt>Merchant update due</dt>
          <dd>5 working days</dd>
        </div>
      </dl>
      <ol className="case-stages">
        {stages.map((name, index) => (
          <li
            key={name}
            className={
              index < stage ? "is-done" : index === stage ? "is-active" : ""
            }
            aria-current={index === stage ? "step" : undefined}
          >
            {index < stage ? <Check size={16} /> : <b>{index + 1}</b>}
            {name}
          </li>
        ))}
      </ol>
      <div className="case-body">
        {stage === 1 && (
          <>
            <p>
              Check all four parties before naming a cause. Then choose who
              follows the case.
            </p>
            <div className="check-grid">
              {checks.map(([id, name, text]) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={checked.includes(id)}
                    onChange={() => flip(checked, setChecked, id)}
                  />
                  <span>
                    <b>{name}</b>
                    {text}
                  </span>
                </label>
              ))}
            </div>
            <label className="field">
              Case owner
              <select
                value={owner}
                onChange={(event) => setOwner(event.target.value)}
              >
                <option value="">Choose an owner</option>
                <option>Product operations</option>
                <option>Authorization engineering</option>
                <option>Partnerships</option>
              </select>
            </label>
          </>
        )}
        {stage === 2 && (
          <>
            <p>
              Choose the safest next step. Changing a risk rule is not an option
              here.
            </p>
            <div className="check-grid">
              {[
                ["reverse", "Reverse the last change", "Fast, with a way back"],
                [
                  "compare",
                  "Compare two versions of the message",
                  "Slower, shows the cause",
                ],
                ["wait", "Observe one more week", "Only if the harm is small"],
              ].map(([id, name, text]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="action"
                    checked={action === id}
                    onChange={() => setAction(id)}
                  />
                  <span>
                    <b>{name}</b>
                    {text}
                  </span>
                </label>
              ))}
            </div>
          </>
        )}
        {stage === 3 && (
          <>
            <p>
              Draft for the merchant. A person reviews it before anything is
              sent.
            </p>
            <blockquote>
              Approval at your store dropped below its usual range in week{" "}
              {opened}. The change is concentrated in card details. We are
              comparing message versions and releases from that week, and we
              will share the result within five working days. Could you confirm
              whether anything changed in your billing system?
            </blockquote>
            <label className="check">
              <input
                type="checkbox"
                checked={informed}
                onChange={(event) => setInformed(event.target.checked)}
              />
              A person reviewed this message
            </label>
          </>
        )}
        {stage === 4 && (
          <>
            <p>Close only with evidence. All three items are required.</p>
            <div className="check-grid">
              {[
                [
                  "back",
                  "Declines are back to the earlier level",
                  "Two weeks in the normal range",
                ],
                [
                  "cause",
                  "The cause is documented",
                  "With the evidence that supports it",
                ],
                [
                  "lesson",
                  "The lesson has an owner",
                  "An alert, a test or a new rule",
                ],
              ].map(([id, name, text]) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={evidence.includes(id)}
                    onChange={() => flip(evidence, setEvidence, id)}
                  />
                  <span>
                    <b>{name}</b>
                    {text}
                  </span>
                </label>
              ))}
            </div>
          </>
        )}
        {done && (
          <p className="case-done">
            <CircleCheck size={22} />
            Case closed in this simulation. Owner: {owner}. Reload or restart to
            try another path.
          </p>
        )}
        <div className="case-actions">
          {!done && (
            <button
              type="button"
              className="button"
              disabled={!ready}
              onClick={() => setStage(stage + 1)}
            >
              {
                [
                  "",
                  "Assign the case",
                  "Start the action",
                  "Mark as informed",
                  "Close the case",
                ][stage]
              }
            </button>
          )}
          <button
            type="button"
            className="button button--quiet"
            onClick={reset}
          >
            Restart
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Monitoring() {
  const [merchant, setMerchant] = useState("D");
  const [metric, setMetric] = useState("approved");
  const [week, setWeek] = useState(52);
  const compact = useCompact();
  const chart = controlChart(merchant, metric);
  const now = chart.weeks[week - 1];
  const known =
    chart.firstAlert && chart.firstAlert.week <= week ? chart.firstAlert : null;
  const board = monitoringBoard(week);
  const recent = summarize(select({ from: week - 3, to: week }));
  const largest = [...board].sort(
    (a, b) => b.declinedValue - a.declinedValue,
  )[0];
  return (
    <main className="page">
      <header className="page-head">
        <h1>Weekly monitoring</h1>
        <p>
          Compares each merchant with its own history and shows when a signal
          would have appeared. Move the date to see only what was known at that
          moment.
        </p>
      </header>
      <section className="card replay">
        <Range
          label="Replay date"
          value={week}
          min={25}
          max={52}
          display={`Close of week ${week}`}
          onChange={setWeek}
        />
        <dl>
          <div>
            <dt>Approval, last 4 weeks</dt>
            <dd>{percent(recent.approvalRate)}</dd>
          </div>
          <div>
            <dt>Declined value, last 4 weeks</dt>
            <dd>{money(recent.declinedValue)}</dd>
          </div>
          <div>
            <dt>Merchants in alert</dt>
            <dd>
              {board.filter((row) => row.status === "alert").length} of{" "}
              {merchants.length}
            </dd>
          </div>
        </dl>
      </section>
      <div className="monitor-grid">
        <div className="monitor-side">
          <section className="card">
            <div className="selectors">
              <div>
                <span>Merchant</span>
                <div className="toggle" role="group" aria-label="Merchant">
                  {merchants.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={merchant === item.id}
                      title={item.name}
                      onClick={() => setMerchant(item.id)}
                    >
                      {item.id}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span>Measure</span>
                <div className="toggle" role="group" aria-label="Measure">
                  {metrics.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={metric === item.id}
                      onClick={() => setMetric(item.id)}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <h2>
              {chart.name}, merchant {merchant}
            </h2>
            <ControlChart
              chart={chart}
              week={week}
              onWeek={setWeek}
              compact={compact}
            />
            <p className="reading-line">
              <b>Week {week}</b>
              <span>Observed {percent(now.rate)}</span>
              <span>Usual level {percent(chart.center)}</span>
              <span>Alert limit {percent(now.limit)}</span>
              <span>{count(now.attempts)} attempts</span>
            </p>
            <ul className="legend legend--lines">
              <li>
                <i className="key-observed" />
                Observed
              </li>
              <li>
                <i className="key-center" />
                Usual level
              </li>
              <li>
                <i className="key-warn" />
                Early warning
              </li>
              <li>
                <i className="key-limit" />
                Alert limit
              </li>
            </ul>
            <p className="hint">
              An alert appears when one week passes the limit, or when three
              weeks in a row pass the early warning. Limits come from the first
              24 weeks and are not a performance target.
            </p>
          </section>
          <section className="card card--amber">
            <h2>Normal does not mean solved</h2>
            <p>
              Merchant {largest.id}{" "}
              {largest.status === "normal" ? "shows no alert, yet it" : "also"}{" "}
              holds the largest declined value of the last four weeks:{" "}
              <b>{money(largest.declinedValue)}</b>. A stable problem never
              triggers a change alert.
            </p>
          </section>
        </div>
        <div className="monitor-side">
          {known ? (
            <section className="card card--alert">
              <h2>
                <TriangleAlert size={21} />
                {chart.name} at merchant {merchant}
              </h2>
              <p className="alert-line">
                The first signal came with <b>week {known.week}</b>. Observed{" "}
                {percent(known.rate)} against a usual {percent(chart.center)}.
              </p>
              <p>
                {metric === "approved"
                  ? "Split the change into card details, available credit and risk checks before choosing an action."
                  : "Compare this reason with the other merchants before choosing an action."}
              </p>
            </section>
          ) : (
            <section className="card card--calm">
              <h2>
                <CircleCheck size={21} />
                No alert for merchant {merchant}
              </h2>
              <p>
                {chart.name} stayed inside its usual range up to week {week}.
              </p>
            </section>
          )}
          <section className="card">
            <h2>All merchants, week {week}</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Merchant</th>
                  <th>Last 4 weeks</th>
                  <th>Against usual</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {board.map((row) => (
                  <tr
                    key={row.id}
                    className={row.id === merchant ? "is-focus" : ""}
                  >
                    <td>
                      <button
                        type="button"
                        className="row-button"
                        onClick={() => setMerchant(row.id)}
                      >
                        <b>{row.id}</b>
                        {row.name}
                      </button>
                    </td>
                    <td>{percent(row.recent)}</td>
                    <td>{points(row.change)}</td>
                    <td>
                      <Status status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
      {controlChart(merchant).firstAlert &&
      controlChart(merchant).firstAlert.week <= week ? (
        <CaseFlow
          key={merchant}
          merchant={merchant}
          week={week}
          opened={controlChart(merchant).firstAlert.week}
        />
      ) : (
        <section className="card case-empty">
          <h2>No open case for merchant {merchant}</h2>
          <p>
            Choose merchant D and a date after week 31 to follow a case from the
            first signal to the lesson.
          </p>
        </section>
      )}
    </main>
  );
}
