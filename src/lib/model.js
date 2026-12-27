import {
  attempts as rows,
  BREAK_WEEK,
  merchants,
  reasons,
  RELIEF_WEEK,
  WEEKS,
} from "../data/dataset.js";

export { BREAK_WEEK, RELIEF_WEEK, WEEKS, merchants, reasons };
export const PERIODS = 13; // Thirteen periods of four weeks.
export const MARGIN = 0.06; // Assumed contribution on each recovered dollar.
export const SPRINT_COST = 6000; // Assumed cost of one team sprint.

export const count = (n) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
export const money = (n) =>
  Math.abs(n) >= 1_000_000
    ? `$${(n / 1_000_000).toFixed(2)}M`
    : Math.abs(n) >= 10_000
      ? `$${Math.round(n / 1000)}k`
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(n);
export const percent = (n, digits = 1) =>
  n === null ? "No attempts" : `${(n * 100).toFixed(digits)}%`;
export const points = (n, digits = 1) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n * 100).toFixed(digits)} pp`;
const within = (value, min, max, name) => {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
};
const share = (a, b) => (b > 0 ? a / b : null);

// ---- Aggregation: always ratios of totals, never averages of rates -----------
export function summarize(list = rows) {
  const t = {
    attempts: 0,
    approved: 0,
    details: 0,
    balance: 0,
    risk: 0,
    value: 0,
    approvedValue: 0,
    detailsValue: 0,
    balanceValue: 0,
    riskValue: 0,
  };
  for (const row of list) {
    for (const key of ["attempts", "approved", "details", "balance", "risk"])
      t[key] += row[key];
    t.approvedValue += row.value.approved;
    for (const key of ["details", "balance", "risk"])
      t[`${key}Value`] += row.value[key];
  }
  const declined = t.attempts - t.approved;
  const declinedValue = t.detailsValue + t.balanceValue + t.riskValue;
  const value = t.approvedValue + declinedValue;
  return {
    ...t,
    value,
    declined,
    declinedValue,
    approvalRate: share(t.approved, t.attempts),
    valueRate: share(t.approvedValue, value),
    averageValue: share(value, t.attempts),
    detailsShare: share(t.details, t.attempts),
    balanceShare: share(t.balance, t.attempts),
    riskShare: share(t.risk, t.attempts),
  };
}

export function select({ merchant = "all", from = 1, to = WEEKS } = {}) {
  return rows.filter(
    (row) =>
      (merchant === "all" ||
        (merchant === "peers"
          ? row.merchant !== "D"
          : row.merchant === merchant)) &&
      row.week >= from &&
      row.week <= to,
  );
}

export const byPeriod = (merchant = "all") =>
  Array.from({ length: PERIODS }, (_, index) => ({
    period: index + 1,
    ...summarize(select({ merchant, from: index * 4 + 1, to: index * 4 + 4 })),
  }));

export function merchantTable(range = {}) {
  const total = summarize(select(range));
  return merchants.map((merchant) => {
    const s = summarize(select({ ...range, merchant: merchant.id }));
    const main = reasons.reduce((a, b) => (s[b.id] > s[a.id] ? b : a));
    return {
      ...merchant,
      ...s,
      attemptShare: s.attempts / total.attempts,
      declineShare: s.declined / total.declined,
      declinedValueShare: s.declinedValue / total.declinedValue,
      mainReason: main,
      mainReasonShare: s[main.id] / s.declined,
    };
  });
}

// ---- Focus: merchant D ---------------------------------------------------------
export function focusStory() {
  const phase = (from, to) => ({
    own: summarize(select({ merchant: "D", from, to })),
    peers: summarize(select({ merchant: "peers", from, to })),
    all: summarize(select({ from, to })),
    weeks: to - from + 1,
  });
  return {
    before: phase(1, BREAK_WEEK - 1),
    during: phase(BREAK_WEEK, RELIEF_WEEK - 1),
    after: phase(RELIEF_WEEK, WEEKS),
    year: phase(1, WEEKS),
  };
}

// ---- Weekly monitoring: control chart against the merchant's own history ---------
export const BASELINE_WEEKS = 24;
export const metrics = [
  { id: "approved", name: "Approval rate", direction: "down" },
  { id: "details", name: "Card details", direction: "up" },
  { id: "balance", name: "Available balance", direction: "up" },
  { id: "risk", name: "Risk checks", direction: "up" },
];
export function controlChart(merchant = "D", metric = "approved") {
  const rule = metrics.find((item) => item.id === metric);
  if (!rule || !merchants.some((item) => item.id === merchant))
    throw new Error("Unknown merchant or metric.");
  const series = select({ merchant });
  const base = series.slice(0, BASELINE_WEEKS);
  const total = (key) => base.reduce((sum, row) => sum + row[key], 0);
  const center = total(metric) / total("attempts");
  const sign = rule.direction === "down" ? -1 : 1;
  let run = 0;
  const weeks = series.map((row) => {
    const rate = row[metric] / row.attempts;
    const error = Math.sqrt((center * (1 - center)) / row.attempts);
    const warning = center + sign * 2 * error;
    const limit = center + sign * 3 * error;
    const beyond = (line) => (sign < 0 ? rate < line : rate > line);
    run = beyond(warning) ? run + 1 : 0;
    const status =
      beyond(limit) || run >= 3 ? "alert" : run ? "watch" : "normal";
    return {
      week: row.week,
      attempts: row.attempts,
      rate,
      warning,
      limit,
      status,
    };
  });
  const firstAlert =
    weeks.find(
      (item) => item.week > BASELINE_WEEKS && item.status === "alert",
    ) ?? null;
  return {
    merchant,
    metric,
    name: rule.name,
    direction: rule.direction,
    center,
    weeks,
    firstAlert,
  };
}

export function monitoringBoard(week = WEEKS) {
  within(week, BASELINE_WEEKS + 1, WEEKS, "Week");
  return merchants.map((merchant) => {
    const chart = controlChart(merchant.id);
    const recent = summarize(
      select({ merchant: merchant.id, from: week - 3, to: week }),
    );
    return {
      ...merchant,
      recent: recent.approvalRate,
      change: recent.approvalRate - chart.center,
      status: chart.weeks[week - 1].status,
      declinedValue: recent.declinedValue,
      balanceDeclines: recent.balance,
    };
  });
}

// ---- Prevention scenario: same attempts, no invented volume -----------------------
export const scenarioDefaults = {
  coverage: 60,
  details: 45,
  balance: 15,
  risk: 0,
};
export function preventionScenario(input = {}, list = rows) {
  const s = { ...scenarioDefaults, ...input };
  for (const [key, value] of Object.entries(s)) within(value, 0, 100, key);
  const base = summarize(list);
  const recovered = {};
  let approvals = 0;
  let value = 0;
  for (const { id } of reasons) {
    const part = (s.coverage / 100) * (s[id] / 100);
    recovered[id] = {
      approvals: base[id] * part,
      value: base[`${id}Value`] * part,
    };
    approvals += recovered[id].approvals;
    value += recovered[id].value;
  }
  return {
    base,
    recovered,
    approvals,
    value,
    contribution: value * MARGIN,
    approvalRate: share(base.approved + approvals, base.attempts),
    valueRate: share(base.approvedValue + value, base.value),
    remaining: base.declined - approvals,
  };
}

// ---- Project economics and priority -------------------------------------------------
const definitions = [
  {
    id: "route",
    name: "Correct the week 31 change",
    merchant: "D",
    term: "short",
    effort: 2,
    recovery: 0.75,
    confidence: 0.7,
    note: "Only declines above the earlier level",
  },
  {
    id: "refresh",
    name: "Refresh saved cards before charging",
    merchant: "D",
    term: "short",
    effort: 3,
    recovery: 0.4,
    confidence: 0.7,
    note: "Only declines at the earlier level",
  },
  {
    id: "timing",
    name: "Charge again when funds are likely",
    merchant: "A and D",
    term: "short",
    effort: 3,
    recovery: 0.22,
    confidence: 0.6,
    note: "Automatic charges only, with a cap",
  },
  {
    id: "split",
    name: "Split payment at checkout",
    merchant: "B",
    term: "medium",
    effort: 6,
    recovery: 0.18,
    confidence: 0.5,
    note: "Offered before the decline happens",
  },
  {
    id: "reminder",
    name: "Low balance reminders",
    merchant: "C, E and F",
    term: "medium",
    effort: 2,
    recovery: 0.08,
    confidence: 0.4,
    note: "Customers choose to receive them",
  },
  {
    id: "rules",
    name: "Review risk rules with outcomes",
    merchant: "All",
    term: "medium",
    effort: 5,
    recovery: 0.1,
    confidence: 0.4,
    note: "Needs confirmed outcomes first",
  },
];
export function projects() {
  const { before, during, after } = focusStory();
  const base = before.own.detailsShare;
  const later = [during, after];
  const excess = later.reduce(
    (sum, p) => sum + p.own.details - p.own.attempts * base,
    0,
  );
  const d = summarize(select({ merchant: "D" }));
  const ticket = d.detailsValue / d.details;
  const of = (ids, reason) => {
    const s = summarize(rows.filter((row) => ids.includes(row.merchant)));
    return { attempts: s[reason], value: s[`${reason}Value`] };
  };
  const pool = {
    route: { attempts: excess, value: excess * ticket },
    refresh: {
      attempts: d.details - excess,
      value: (d.details - excess) * ticket,
    },
    timing: of(["A", "D"], "balance"),
    split: of(["B"], "balance"),
    reminder: of(["C", "E", "F"], "balance"),
    rules: of(["A", "B", "C", "D", "E", "F"], "risk"),
  };
  const total = summarize();
  const list = definitions.map((project) => {
    const { attempts, value } = pool[project.id];
    const approvals = attempts * project.recovery;
    const recoveredValue = value * project.recovery;
    const contribution = recoveredValue * MARGIN;
    const cost = project.effort * SPRINT_COST;
    return {
      ...project,
      eligible: value,
      approvals,
      recoveredValue,
      contribution,
      cost,
      points: approvals / total.attempts,
      payback: contribution > 0 ? (cost / contribution) * 12 : null,
    };
  });
  const top = (key) => Math.max(...list.map((item) => item[key]));
  const maxPoints = top("points");
  const maxContribution = top("contribution");
  return list
    .map((item) => {
      const impact =
        40 * (item.points / maxPoints) +
        40 * (item.contribution / maxContribution) +
        20 * item.confidence;
      return { ...item, impact, priority: impact / item.effort };
    })
    .sort((a, b) => b.priority - a.priority)
    .map((item, index) => ({ ...item, rank: index + 1 }));
}
export function planTotals() {
  const list = projects();
  const add = (key) => list.reduce((sum, item) => sum + item[key], 0);
  return {
    recoveredValue: add("recoveredValue"),
    contribution: add("contribution"),
    cost: add("cost"),
    points: add("points"),
    payback: (add("cost") / add("contribution")) * 12,
    effort: add("effort"),
  };
}
