import React, { useState } from "react";
import {
  ArrowRight,
  Ban,
  Calculator,
  Check,
  CircleHelp,
  Cpu,
  KeyRound,
  ListChecks,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import {
  ApprovalTrend,
  PhaseBars,
  PriorityMap,
  ReasonLegend,
  SplitBar,
  reasonTone,
} from "../ui/charts.jsx";
import {
  BREAK_WEEK,
  RELIEF_WEEK,
  count,
  focusStory,
  merchantTable,
  money,
  percent,
  planTotals,
  points,
  projects,
  reasons,
  select,
  summarize,
} from "../lib/model.js";
import { slides } from "./slides.js";
import { Term, useHint } from "../ui/hint.jsx";
import {
  approvedHint,
  askHints,
  causeHints,
  concept,
  columnHints,
  economicsHint,
  goalHints,
  kpiHints,
  leverHints,
  leverRowHint,
  limitHints,
  merchantHint,
  noteHints,
  phaseHint,
  planHint,
  projectHint,
  reasonHint,
  roadHint,
  routineHints,
  shareHint,
  systemHints,
  toolHints,
} from "./hints.js";

const all = summarize();
const table = merchantTable();
const row = (id) => table.find((item) => item.id === id);
const story = focusStory();
const list = projects();
const plan = planTotals();

function Frame({ slide, children }) {
  return (
    <article className={`slide slide--${slide.slug}`} data-slide={slide.number}>
      <header className="slide-top">
        <p>
          <b>{slide.group}</b>
          <span>{slide.tag}</span>
        </p>
        <p>Digital bank, credit card approval study</p>
      </header>
      <h2>{slide.title}</h2>
      <div className="slide-body">{children}</div>
      <footer className="slide-foot">
        <span>{slide.source}</span>
        <b>
          {slide.number} / {slides.length}
        </b>
      </footer>
    </article>
  );
}
const Tag = ({ reason }) => (
  <span className={`tag tag--${reasonTone[reason.id]}`}>{reason.name}</span>
);

function Summary({ slide }) {
  const bind = useHint();
  const D = row("D");
  const B = row("B");
  const blocks = [
    [
      "Operation",
      `${percent(all.approvalRate)} of credit card attempts are approved, or ${percent(all.valueRate)} by value. The rate fell to ${percent(story.during.all.approvalRate)} between weeks ${BREAK_WEEK} and ${RELIEF_WEEK - 1}.`,
    ],
    [
      "What is wrong",
      `Merchant D fails on card details: an old gap plus a break. Merchant B fails on available credit, with fewer but larger purchases.`,
    ],
    [
      "What to do",
      `First ${list[0].name.toLowerCase()}, then ${list[1].name.toLowerCase()} and ${list[2].name.toLowerCase()}. The other three follow by month six.`,
    ],
  ];
  return (
    <Frame slide={slide}>
      <div className="summary">
        <div className="summary-text">
          {blocks.map(([title, text]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
          <section className="note note--blue" {...bind(noteHints.protected)}>
            <h3>What stays protected</h3>
            <p>
              Risk rules do not change to improve the rate. Correct declines
              stay declined.
            </p>
          </section>
        </div>
        <div className="summary-chart">
          <h3>
            Credit card approval by count<small>four-week periods</small>
          </h3>
          <ApprovalTrend height={392} />
          <dl className="kpis">
            <div {...bind(kpiHints.approval)}>
              <dd>{percent(all.approvalRate)}</dd>
              <dt>approved, by count</dt>
            </div>
            <div className="is-bad" {...bind(kpiHints.drop)}>
              <dd>
                {points(
                  story.during.own.approvalRate - story.before.own.approvalRate,
                )}
              </dd>
              <dt>merchant D during the break</dt>
            </div>
            <div {...bind(merchantHint(D))}>
              <dd>{percent(D.declineShare, 0)}</dd>
              <dt>of declines are at merchant D</dt>
            </div>
            <div {...bind(merchantHint(B))}>
              <dd>{percent(B.declinedValueShare, 0)}</dd>
              <dt>of declined value is at merchant B</dt>
            </div>
          </dl>
        </div>
      </div>
    </Frame>
  );
}

export function MerchantTable({ rows = table, onSelect, active }) {
  const totals = summarize();
  const bind = useHint();
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Merchant</th>
          <th>How customers pay</th>
          <th>Share of attempts</th>
          <th>Approval</th>
          <th>Share of declined value</th>
          <th>Average purchase</th>
          <th>Main decline reason</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => (
          <tr
            key={item.id}
            className={
              active === item.id
                ? "is-active"
                : item.id === "D"
                  ? "is-focus"
                  : ""
            }
            {...(onSelect ? {} : bind(merchantHint(item)))}
          >
            <td>
              {onSelect ? (
                <button
                  type="button"
                  className="row-button"
                  onClick={() => onSelect(item.id)}
                >
                  <b>{item.id}</b>
                  {item.name}
                </button>
              ) : (
                <>
                  <b>{item.id}</b>
                  {item.name}
                </>
              )}
            </td>
            <td>{item.mode}</td>
            <td>
              <span className="cell-bar">
                <b>{percent(item.attemptShare, 0)}</b>
                <i>
                  <em
                    className={item.id === "D" ? "seg--blue" : "seg--gray"}
                    style={{ width: `${(item.attemptShare / 0.4) * 100}%` }}
                  />
                </i>
              </span>
            </td>
            <td className="big">{percent(item.approvalRate)}</td>
            <td>
              <span className="cell-bar">
                <b>{percent(item.declinedValueShare, 0)}</b>
                <i>
                  <em
                    className={item.id === "B" ? "seg--amber" : "seg--gray"}
                    style={{
                      width: `${(item.declinedValueShare / 0.4) * 100}%`,
                    }}
                  />
                </i>
              </span>
            </td>
            <td>{money(item.averageValue)}</td>
            <td>
              <Tag reason={item.mainReason} />
              <small>{percent(item.mainReasonShare, 0)} of its declines</small>
            </td>
          </tr>
        ))}
        <tr className="is-total">
          <td>All six</td>
          <td>{count(totals.attempts)} attempts</td>
          <td>100%</td>
          <td className="big">{percent(totals.approvalRate)}</td>
          <td>{money(totals.declinedValue)}</td>
          <td>{money(totals.averageValue)}</td>
          <td>
            <Tag reason={reasons[1]} />
            <small>
              {percent(totals.credit / totals.declined, 0)} of all declines
            </small>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
function Merchants({ slide }) {
  const bind = useHint();
  const D = row("D");
  const B = row("B");
  return (
    <Frame slide={slide}>
      <div className="with-notes">
        <MerchantTable />
        <aside>
          <section className="note note--blue" {...bind(merchantHint(D))}>
            <h3>D sets the rate</h3>
            <p>
              Automatic charges to saved cards. {percent(D.attemptShare, 0)} of
              attempts and {percent(D.declineShare, 0)} of declines. Card
              details explain {percent(D.mainReasonShare, 0)} of them.
            </p>
          </section>
          <section className="note note--amber" {...bind(merchantHint(B))}>
            <h3>B holds the money</h3>
            <p>
              Only {percent(B.attemptShare, 0)} of attempts, but purchases of{" "}
              {money(B.averageValue)} on average. Available credit explains{" "}
              {percent(B.mainReasonShare, 0)} of its declines.
            </p>
          </section>
          <section className="note" {...bind(noteHints.others)}>
            <h3>The other four</h3>
            <p>
              They approve between{" "}
              {percent(
                Math.min(
                  ...table
                    .filter((r) => !["B", "D"].includes(r.id))
                    .map((r) => r.approvalRate),
                ),
              )}{" "}
              and {percent(Math.max(...table.map((r) => r.approvalRate)))}.
              Worth watching, not a priority.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

const merchantTone = {
  D: "blue",
  B: "amber",
  A: "g1",
  C: "g2",
  E: "g3",
  F: "g4",
};
function Declines({ slide }) {
  const bind = useHint();
  const order = ["D", "B", "A", "C", "E", "F"].map(row);
  const parts = (key) =>
    order.map((item) => ({
      id: item.id,
      name: `Merchant ${item.id}`,
      short: item.id,
      tone: merchantTone[item.id],
      value: item[key],
      hint: shareHint(item, key),
    }));
  const D = row("D");
  const B = row("B");
  const blocks = [
    [
      "Declined attempts",
      "Share of each merchant",
      count(all.declined),
      "declined",
      "D",
    ],
    [
      "Declined value",
      "Share of each merchant",
      money(all.declinedValue),
      "declinedValue",
      "B",
    ],
  ];
  return (
    <Frame slide={slide}>
      <div className="with-notes">
        <div className="bars">
          {blocks.map(([title, text, total, key, focus]) => (
            <section key={title}>
              <header>
                <h3>
                  {title}
                  <small>{text}</small>
                </h3>
                <strong>{total}</strong>
              </header>
              <SplitBar parts={parts(key)} label={title} focus={focus} />
              <ul className="split-key">
                {order.map((item) => (
                  <li key={item.id} {...bind(shareHint(item, key))}>
                    <i className={`seg--${merchantTone[item.id]}`} />
                    <span>
                      {item.id}, {item.name}
                    </span>
                    <b>{percent(item[key] / all[key], 0)}</b>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <header>
              <h3>
                Every attempt, by result<small>Share of all attempts</small>
              </h3>
              <strong>{percent(1 - all.approvalRate)} declined</strong>
            </header>
            <SplitBar
              label="Every attempt"
              parts={[
                ...reasons.map((reason) => ({
                  id: reason.id,
                  name: reason.name,
                  short: "",
                  tone: reasonTone[reason.id],
                  value: all[reason.id],
                  hint: reasonHint(reason),
                })),
                {
                  id: "ok",
                  name: "Approved",
                  tone: "g4",
                  value: all.approved,
                  hint: approvedHint,
                },
              ]}
            />
            <ul className="split-key split-key--3">
              {reasons.map((reason) => (
                <li key={reason.id} {...bind(reasonHint(reason))}>
                  <i className={`seg--${reasonTone[reason.id]}`} />
                  <span>{reason.name}</span>
                  <b>{percent(all[`${reason.id}Share`])}</b>
                  <small>
                    {money(all[`${reason.id}Value`])} declined,{" "}
                    {percent(all[`${reason.id}Value`] / all.declinedValue, 0)}{" "}
                    of declined value
                  </small>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside>
          <section className="note note--blue">
            <h3>D leads by count</h3>
            <p>
              {percent(D.declineShare, 0)} of declined attempts and{" "}
              {percent(D.declinedValueShare, 0)} of declined value.
            </p>
          </section>
          <section className="note note--amber">
            <h3>B leads by value</h3>
            <p>
              {percent(B.declineShare, 0)} of declined attempts, but{" "}
              {percent(B.declinedValueShare, 0)} of declined value.
            </p>
          </section>
          <section className="note" {...bind(noteHints.care)}>
            <h3>Read with care</h3>
            <p>
              Declined value is money people tried to spend. It is not proven
              lost sales, and one person can try more than once.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

function MerchantD({ slide }) {
  const bind = useHint();
  const phases = [
    ["Weeks 1 to 30", story.before],
    [`Weeks ${BREAK_WEEK} to ${RELIEF_WEEK - 1}`, story.during],
    [`Weeks ${RELIEF_WEEK} to 52`, story.after],
  ];
  const extra =
    (story.after.own.detailsShare - story.before.own.detailsShare) *
    (story.after.own.attempts / story.after.weeks);
  return (
    <Frame slide={slide}>
      <div className="focus">
        <section>
          <h3>
            Card-details declines at merchant D
            <small>share of all its attempts</small>
          </h3>
          <PhaseBars />
        </section>
        <div>
          <section className="note note--blue" {...bind(noteHints.gap)}>
            <h3>The old gap</h3>
            <strong>
              {percent(story.before.own.detailsShare)}
              <small>
                against {percent(story.before.peers.detailsShare)} at other
                merchants
              </small>
            </strong>
            <p>It was there from the first week, long before the break.</p>
          </section>
          <section className="note note--red" {...bind(noteHints.break)}>
            <h3>The break and the partial recovery</h3>
            <strong>
              {percent(story.before.own.detailsShare, 0)}
              <ArrowRight size={26} />
              {percent(story.during.own.detailsShare, 0)}
              <ArrowRight size={26} />
              {percent(story.after.own.detailsShare, 0)}
            </strong>
            <p>
              Today the break still adds about {count(extra)} declines every
              week.
            </p>
          </section>
          <table className="data-table">
            <thead>
              <tr>
                <th>Approval by count</th>
                {phases.map(([name]) => (
                  <th key={name}>{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="is-focus">
                <td>
                  <b>Merchant D</b>
                </td>
                {phases.map(([name, p]) => (
                  <td key={name} {...bind(phaseHint(name, p, "own"))}>
                    {percent(p.own.approvalRate)}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Other merchants</td>
                {phases.map(([name, p]) => (
                  <td key={name} {...bind(phaseHint(name, p, "peers"))}>
                    {percent(p.peers.approvalRate)}
                  </td>
                ))}
              </tr>
              <tr>
                <td>All merchants</td>
                {phases.map(([name, p]) => (
                  <td key={name} {...bind(phaseHint(name, p, "all"))}>
                    {percent(p.all.approvalRate)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Frame>
  );
}

const causes = [
  {
    title: "The old gap",
    text: "Present since the first week",
    rows: [
      [
        "Merchant D",
        "Saved cards are charged without a refresh",
        "Update details before each charge",
        "Age of saved cards, declined against approved",
        "Higher",
      ],
      [
        "Payment processor",
        "Automatic charges are not marked as such",
        "Correct the indicator in the message",
        "Message fields at D and at another merchant",
        "Higher",
      ],
      [
        "Card issuer",
        "Customers replaced or locked their cards",
        "Ask the customer to confirm the card",
        "Share of declines that succeed after an update",
        "Medium",
      ],
      [
        "Card network",
        "The update service does not cover some cards",
        "Add a second source of updates",
        "Coverage of updates by card type",
        "Lower",
      ],
    ],
  },
  {
    title: `The break in week ${BREAK_WEEK}`,
    text: `Eased in week ${RELIEF_WEEK}, not solved`,
    rows: [
      [
        "Payment processor",
        "A route or message format changed",
        "Correct or reverse the change",
        "Release dates and routes around the break",
        "Higher",
      ],
      [
        "Merchant D",
        "A billing release changed what is sent",
        "Correct the release in stages",
        "Version of each charge, before and after",
        "Higher",
      ],
      [
        "Card issuer",
        "A validation rule became stricter",
        "Test the rule and adjust it",
        "Response codes by day",
        "Medium",
      ],
      [
        "Customers",
        "Many cards expired at the same time",
        "Remind customers earlier",
        "Expiry dates of the cards declined",
        "Lower",
      ],
    ],
  },
];
function Hypotheses({ slide }) {
  return (
    <Frame slide={slide}>
      <div className="causes">
        {causes.map((problem, index) => (
          <section key={problem.title}>
            <header>
              <b>{index + 1}</b>
              <h3>
                {problem.title}
                <small>{problem.text}</small>
              </h3>
            </header>
            <table>
              <thead>
                <tr>
                  <th>Who could own it</th>
                  <th>Possible cause and fix</th>
                  <th>Evidence that separates it</th>
                  <th>My order</th>
                </tr>
              </thead>
              <tbody>
                {problem.rows.map(([who, cause, fix, evidence, level]) => (
                  <tr key={who} className={level === "Higher" ? "is-high" : ""}>
                    <td>
                      <b>{who}</b>
                    </td>
                    <td>
                      <span className="cause">
                        <Term hint={causeHints[cause]}>{cause}</Term>
                      </span>
                      <span className="fix">
                        <Term hint={causeHints[fix]}>{fix}</Term>
                      </span>
                    </td>
                    <td>{evidence}</td>
                    <td>
                      <b className={`level level--${level.toLowerCase()}`}>
                        {level}
                      </b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </Frame>
  );
}

function Levers({ slide }) {
  const bind = useHint();
  const ids = ["B", "A", "D", "C"].map(row);
  return (
    <Frame slide={slide}>
      <div className="levers">
        <section>
          <h3>Declines for available credit</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Merchant</th>
                <th>Share of its attempts</th>
                <th>Declined value</th>
                <th>Average purchase</th>
              </tr>
            </thead>
            <tbody>
              {ids.map((item) => (
                <tr
                  key={item.id}
                  className={item.id === "B" ? "is-amber" : ""}
                  {...bind(leverRowHint(item))}
                >
                  <td>
                    <b>{item.id}</b>
                    {item.name}
                  </td>
                  <td>{percent(item.creditShare)}</td>
                  <td>{money(item.creditValue)}</td>
                  <td>{money(item.averageValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div className="lever-cards">
          <section className="note note--amber" {...bind(leverHints.large)}>
            <h3>Large purchases</h3>
            <ul>
              <li>Offer another way to pay before the decline</li>
              <li>Test splitting the amount, with clear cost</li>
            </ul>
          </section>
          <section className="note note--amber" {...bind(leverHints.automatic)}>
            <h3>Automatic charges</h3>
            <ul>
              <li>Choose a better day to charge</li>
              <li>Limit repeats and tell the customer</li>
            </ul>
          </section>
          <section className="note note--teal" {...bind(leverHints.risk)}>
            <h3>Risk checks</h3>
            <ul>
              <li>Collect confirmed outcomes first</li>
              <li>Change one rule at a time, with a loss limit</li>
            </ul>
          </section>
        </div>
        <section className="concept">
          <div>
            <span className="chip">Product concept</span>
            <h3>Split payment</h3>
            <p>
              When a purchase is above the available credit, checkout offers to
              divide it. Only the first part uses the card limit today.
            </p>
            <ol>
              <li>Offered before the attempt, never after a decline</li>
              <li>Full cost shown before the customer accepts</li>
              <li>Needs its own credit rules and loss limits</li>
            </ol>
          </div>
          <div className="concept-visual">
            <h4>A $420 purchase with $300 of credit free</h4>
            <p>One payment</p>
            <div className="money-bar">
              <i
                className="seg--g3"
                style={{ width: "71.4%" }}
                {...bind(concept.free)}
              >
                $300 available
              </i>
              <i
                className="is-missing"
                style={{ width: "28.6%" }}
                {...bind(concept.missing)}
              >
                $120 short
              </i>
            </div>
            <p className="is-no">
              <Ban size={17} />
              Declined
            </p>
            <p>Three payments of $140</p>
            <div className="money-bar">
              <i
                className="seg--amber"
                style={{ width: "33.3%" }}
                {...bind(concept.first)}
              >
                $140 today
              </i>
              <i
                className="seg--g3"
                style={{ width: "33.3%" }}
                {...bind(concept.later)}
              >
                $140
              </i>
              <i
                className="seg--g3"
                style={{ width: "33.3%" }}
                {...bind(concept.later)}
              >
                $140
              </i>
            </div>
            <p className="is-yes">
              <Check size={17} />
              The first part fits the available credit
            </p>
          </div>
        </section>
      </div>
    </Frame>
  );
}

function Economics({ slide }) {
  const bind = useHint();
  const [column, setColumn] = useState(null);
  const over = (index) => ({
    onPointerEnter: () => setColumn(index),
    "data-on": column === index ? "" : undefined,
  });
  return (
    <Frame slide={slide}>
      <div className="with-notes">
        <table
          className="data-table data-table--roomy data-table--cross"
          onPointerLeave={() => setColumn(null)}
        >
          <thead>
            <tr>
              <th {...over(0)}>Project</th>
              <th {...over(1)}>Merchant</th>
              <th {...over(2)}>
                <Term hint={columnHints[2]}>Declined value it can reach</Term>
              </th>
              <th {...over(3)}>
                <Term hint={columnHints[3]}>Assumed recovery</Term>
              </th>
              <th {...over(4)}>
                <Term hint={columnHints[4]}>Recovered purchases</Term>
              </th>
              <th {...over(5)}>
                <Term hint={columnHints[5]}>Contribution a year</Term>
              </th>
              <th {...over(6)}>
                <Term hint={columnHints[6]}>Build cost</Term>
              </th>
              <th {...over(7)}>
                <Term hint={columnHints[7]}>Payback</Term>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr
                key={item.id}
                className={item.term === "short" ? "is-focus" : ""}
                {...bind(economicsHint(item))}
              >
                <td {...over(0)}>
                  <b>{item.rank}</b>
                  {item.name}
                  <small>{item.note}</small>
                </td>
                <td {...over(1)}>{item.merchant.replace(" and ", ", ")}</td>
                <td {...over(2)}>{money(item.eligible)}</td>
                <td {...over(3)}>{percent(item.recovery, 0)}</td>
                <td {...over(4)}>{money(item.recoveredValue)}</td>
                <td {...over(5)}>
                  <strong>{money(item.contribution)}</strong>
                </td>
                <td {...over(6)}>{money(item.cost)}</td>
                <td {...over(7)}>
                  <strong>{Math.round(item.payback)} months</strong>
                </td>
              </tr>
            ))}
            <tr className="is-total" {...bind(planHint)}>
              <td>All six projects</td>
              <td />
              <td />
              <td />
              <td>{money(plan.recoveredValue)}</td>
              <td>{money(plan.contribution)}</td>
              <td>{money(plan.cost)}</td>
              <td>{Math.round(plan.payback)} months</td>
            </tr>
          </tbody>
        </table>
        <aside>
          <section className="note note--blue">
            <h3>How to read it</h3>
            <p>
              Blue rows are the first three months. The last two projects pay
              back slowly, so they need better evidence before any build.
            </p>
          </section>
          <section className="note">
            <h3>Assumptions</h3>
            <dl>
              <div>
                <dt>Contribution margin</dt>
                <dd>6%</dd>
              </div>
              <div>
                <dt>Cost per sprint</dt>
                <dd>$6,000</dd>
              </div>
              <div>
                <dt>Purchase volume</dt>
                <dd>Same year</dd>
              </div>
            </dl>
          </section>
          <section className="note">
            <h3>No double counting</h3>
            <p>
              Merchant D card-details declines are split: the earlier level goes
              to one project, the increase goes to the other.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

function Priority({ slide }) {
  const bind = useHint();
  const terms = [
    ["Short term, months 1 to 3", "short"],
    ["Medium term, months 4 to 6", "medium"],
  ];
  return (
    <Frame slide={slide}>
      <p className="index-formula">
        <strong>Priority</strong>
        <span className="fraction">
          <b>
            <em>40</em> approval gain + <em>40</em> contribution + <em>20</em>{" "}
            confidence
          </b>
          <b>Effort in sprints</b>
        </span>
        <small>
          Approval gain and contribution are compared with the best project.
          Confidence goes from 0 to 1.
        </small>
      </p>
      <PriorityMap />
      <div className="terms">
        {terms.map(([title, term]) => (
          <section key={term} className={`term term--${term}`}>
            <h3>{title}</h3>
            <ol>
              {list
                .filter((item) => item.term === term)
                .map((item) => (
                  <li key={item.id} {...bind(projectHint(item))}>
                    <b>{item.rank}</b>
                    {item.name}
                  </li>
                ))}
            </ol>
          </section>
        ))}
      </div>
    </Frame>
  );
}

const steps = {
  route: [
    "Compare messages and releases around the break",
    "Correct in stages, with a way back",
    "Add an alert for future changes",
  ],
  refresh: [
    "Measure the age of saved cards",
    "Refresh before the charge for half of customers",
    "Extend if approval rises against the other half",
  ],
  timing: [
    "Find when customers pay the card bill",
    "Test one better charge date, with a cap",
    "Extend to merchants with automatic charges",
  ],
  reminder: [
    "Confirm consent and message costs",
    null,
    "Test a reminder before large charges",
  ],
  split: [
    "Check understanding, credit rules and cost",
    null,
    "Pilot at merchant B with a loss limit",
  ],
  rules: [
    "Collect confirmed outcomes",
    null,
    "Change one rule and watch losses",
  ],
};
function Roadmap({ slide }) {
  const bind = useHint();
  const group = (term, title) => (
    <>
      <tr className={`road-group road-group--${term}`}>
        <td colSpan="4">{title}</td>
      </tr>
      {list
        .filter((item) => item.term === term)
        .map((item, index) => (
          <tr key={item.id}>
            <td {...bind(projectHint(item))}>
              <b>{item.rank}</b>
              {item.name}
              <small>{item.effort} sprints</small>
            </td>
            <td {...bind(roadHint(item, 0))}>{steps[item.id][0]}</td>
            {term === "short" ? (
              <td className="is-short" {...bind(roadHint(item, 1))}>
                {steps[item.id][1]}
              </td>
            ) : index === 0 ? (
              <td className="is-waiting" rowSpan="3">
                <b>Waiting on purpose</b>Discovery only. Capacity goes to the
                first three projects.
              </td>
            ) : null}
            <td
              className={term === "short" ? "is-medium" : "is-medium is-strong"}
              {...bind(roadHint(item, 2))}
            >
              {steps[item.id][2]}
            </td>
          </tr>
        ))}
    </>
  );
  return (
    <Frame slide={slide}>
      <table className="road">
        <thead>
          <tr>
            <th>Project</th>
            <th>Discovery</th>
            <th>Months 1 to 3</th>
            <th>Months 4 to 6</th>
          </tr>
        </thead>
        <tbody>
          {group("short", "First three projects")}
          {group("medium", "Next three projects")}
        </tbody>
      </table>
      <div className="road-notes">
        <p className="note note--blue">
          <b>Review at month 3</b>Are declines at merchant D back to the earlier
          level, and is the old gap closing?
        </p>
        <p className="note note--teal">
          <b>Review at month 6</b>Which gains hold against the comparison group,
          with losses under the limit?
        </p>
      </div>
    </Frame>
  );
}

const routine = [
  [
    "Detect",
    "Compare each merchant with its own history.",
    "Data",
    "Every week",
  ],
  [
    "Assign",
    "Check who changed what. Name one owner.",
    "Product operations",
    "Within 2 working days",
  ],
  [
    "Act",
    "Reverse the change, or test a small fix.",
    "Project owner",
    "Date agreed per case",
  ],
  [
    "Inform",
    "Tell the merchant what is known and what is next.",
    "Product operations",
    "Within 5 working days",
  ],
  [
    "Review",
    "Confirm the result, the cause and the lesson.",
    "Shared review",
    "Before closing",
  ],
];
function Routine({ slide }) {
  const bind = useHint();
  const now = summarize(select({ from: 40 }));
  const d = summarize(select({ from: 40, merchant: "D" }));
  const goals = [
    [
      "Approval by count",
      percent(now.approvalRate),
      percent(now.approvalRate + 0.015),
      "All merchants, six-month total",
    ],
    [
      "Approval by value",
      percent(now.valueRate),
      percent(now.valueRate + 0.015),
      "Read together with the first goal",
    ],
    [
      "Card details at merchant D",
      percent(d.detailsShare),
      "Below 8%",
      "Share of its attempts",
    ],
    [
      "Risk quality",
      "No increase",
      "",
      "Fraud and credit losses, read after they mature",
    ],
  ];
  return (
    <Frame slide={slide}>
      <ol className="routine">
        {routine.map(([name, text, owner, when], index) => (
          <li key={name} {...bind(routineHints[name])}>
            <h3>
              <b>{index + 1}</b>
              {name}
            </h3>
            <p>{text}</p>
            <dl>
              <div>
                <dt>Owner</dt>
                <dd>{owner}</dd>
              </div>
              <div>
                <dt>When</dt>
                <dd>{when}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
      <section className="goals">
        <h3>
          Goal for the next six months
          <small>
            Approve more valid payments without accepting more losses
          </small>
        </h3>
        <div>
          {goals.map(([name, from, to, text]) => (
            <article key={name} {...bind(goalHints[name])}>
              <h4>{name}</h4>
              <strong>
                {from}
                {to && (
                  <>
                    <ArrowRight size={24} />
                    {to}
                  </>
                )}
              </strong>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="limits">
        <h3>Rules that do not bend</h3>
        <p {...bind(limitHints.rule)}>
          <ShieldCheck size={20} />
          Never loosen a risk rule to improve approval.
        </p>
        <p {...bind(limitHints.repeat)}>
          <ListChecks size={20} />
          Never repeat a charge without a cap and a reason.
        </p>
        <p {...bind(limitHints.owner)}>
          <UserRoundCheck size={20} />
          Never close a case without a named owner and evidence.
        </p>
      </section>
    </Frame>
  );
}

export const analystTools = [
  ["get_approval_summary", "Approval and declines, by merchant"],
  ["explain_merchant_d", "Before, during and after the break"],
  ["simulate_prevention", "Approval if some declines were prevented"],
  ["get_weekly_signals", "Monitoring board at any week"],
  ["rank_projects", "The action plan and its inputs"],
];
export function AnalystMap() {
  const bind = useHint();
  const lanes = [
    [
      "is-public",
      ListChecks,
      "Public site",
      "Guided analyst",
      [
        "Reads the question with keyword rules",
        "Picks a calculation and its inputs",
        "Fills an answer template",
      ],
      "No AI model and no network call",
    ],
    [
      "is-live",
      Cpu,
      "Optional, on your own computer",
      "Live AI analyst",
      [
        "A language model reads the question",
        "It chooses tools, in up to four rounds",
        "It writes the answer from the results",
      ],
      "Needs the operator's own API key",
    ],
  ];
  return (
    <div className="lanes">
      <div className="lane-list">
        {lanes.map(([tone, Icon, where, name, items, limit]) => (
          <section
            key={name}
            className={`lane ${tone}`}
            {...bind(systemHints[tone])}
          >
            <header>
              <Icon size={24} />
              <h3>
                {name}
                <small>{where}</small>
              </h3>
            </header>
            <ol>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <footer>{limit}</footer>
          </section>
        ))}
      </div>
      <ArrowRight className="lane-arrow" size={34} />
      <section className="lane-tools">
        <header>
          <Calculator size={24} />
          <h3>
            Five read-only tools<small>Same checks for both paths</small>
          </h3>
        </header>
        <ul>
          {analystTools.map(([name, text]) => (
            <li key={name} {...bind(toolHints[name])}>
              <code>{name}</code>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
      <ArrowRight className="lane-arrow" size={34} />
      <div className="lane-out">
        <section className="note note--blue" {...bind(systemHints.answer)}>
          <h3>Answer and evidence</h3>
          <p>Each reply lists the tools used and their raw results.</p>
        </section>
        <section className="note">
          <h3>Example</h3>
          <p>“What if success on card details is 30%?”</p>
          <p>
            Runs <code>simulate_prevention</code> with that input and shows the
            result.
          </p>
        </section>
        <section className="note note--red" {...bind(systemHints.limits)}>
          <h3>Not possible</h3>
          <ul>
            <li>
              <Ban size={17} />
              Approve or repeat a payment
            </li>
            <li>
              <Ban size={17} />
              Change a rule
            </li>
            <li>
              <Ban size={17} />
              Contact a merchant
            </li>
            <li>
              <KeyRound size={17} />
              See or reveal a key
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
const AiAnalyst = ({ slide }) => (
  <Frame slide={slide}>
    <AnalystMap />
  </Frame>
);

function Decision({ slide }) {
  const bind = useHint();
  const asks = [
    [
      "Approve discovery",
      "Two weeks to confirm the cause at merchant D and the best day for automatic charges.",
      "Product operations",
      [
        "Messages and releases from week 31",
        "Age of the saved cards",
        "Days when card bills are paid",
      ],
    ],
    [
      "Name the owners",
      "One person for each of the first three projects, with time reserved for it.",
      "Engineering and partnerships",
      [
        "Correct the week 31 change",
        "Refresh saved cards",
        "Charge again when credit is free",
      ],
    ],
    [
      "Agree the stop rules",
      "The limits that would pause a test, written down before it starts.",
      "Risk and customer service",
      [
        "Losses above the agreed limit",
        "More repeated charges",
        "More customer complaints",
      ],
    ],
  ];
  return (
    <Frame slide={slide}>
      <div className="asks">
        {asks.map(([title, text, owner, items], index) => (
          <section key={title} {...bind(askHints[title])}>
            <b>{index + 1}</b>
            <h3>{title}</h3>
            <p>{text}</p>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <footer>{owner}</footer>
          </section>
        ))}
      </div>
      <div className="closing">
        <div>
          <h3>What would change this recommendation</h3>
          <ul>
            <li>
              <CircleHelp size={20} />
              The break also appears at merchants outside this dataset
            </li>
            <li>
              <CircleHelp size={20} />
              Most declined customers already succeed on a second attempt
            </li>
            <li>
              <CircleHelp size={20} />
              Refreshed cards fail at the same rate as the others
            </li>
          </ul>
        </div>
        <p>
          Guilherme Camaratta
          <small>
            Product strategy, interface, data model and analyst backend
          </small>
        </p>
      </div>
    </Frame>
  );
}

const views = {
  summary: Summary,
  merchants: Merchants,
  declines: Declines,
  "merchant-d": MerchantD,
  hypotheses: Hypotheses,
  levers: Levers,
  economics: Economics,
  priority: Priority,
  roadmap: Roadmap,
  routine: Routine,
  "ai-analyst": AiAnalyst,
  decision: Decision,
};
export function Slide({ slide }) {
  const View = views[slide.slug];
  return <View slide={slide} />;
}
export { ReasonLegend, Tag };
