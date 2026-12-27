// The detail shown when someone points at, focuses or taps a part of a slide.
// Every number is calculated by the same model that draws the slide.
import {
  BREAK_WEEK,
  MARGIN,
  RELIEF_WEEK,
  SPRINT_COST,
  byPeriod,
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

const all = summarize();
const table = merchantTable();
const story = focusStory();
const plan = planTotals();
const tones = { details: "blue", credit: "amber", risk: "teal" };
const merchantTones = { D: "blue", B: "amber" };
const months = (n) => `${Math.round(n)} months`;

const byReason = (item, key = "") =>
  reasons.map((reason) => {
    const base = key ? item.declinedValue : item.declined;
    const value = item[`${reason.id}${key}`];
    return {
      name: reason.name,
      tone: tones[reason.id],
      share: value / base,
      value: percent(value / base, 0),
    };
  });

// ---- Merchants ---------------------------------------------------------------
export const merchantHint = (item) => ({
  tone: merchantTones[item.id] ?? "gray",
  kind: `Merchant ${item.id}, ${item.mode.toLowerCase()}`,
  title: item.name,
  stats: [
    ["Approval by count", percent(item.approvalRate)],
    ["Approval by value", percent(item.valueRate)],
  ],
  lead: {
    label: "Main decline reason",
    name: item.mainReason.name,
    value: `${percent(item.mainReasonShare, 0)} of its declines`,
    tone: tones[item.mainReason.id],
  },
  rows: [
    ["Purchase attempts", count(item.attempts)],
    ["Declined attempts", count(item.declined)],
    ["Declined value", money(item.declinedValue)],
    ["Average purchase", money(item.averageValue)],
  ],
});

// One segment of a composition bar, by count or by value.
export function shareHint(item, key) {
  const value = key === "declinedValue";
  const main = reasons.reduce((a, b) =>
    item[`${b.id}${value ? "Value" : ""}`] >
    item[`${a.id}${value ? "Value" : ""}`]
      ? b
      : a,
  );
  const base = item[key];
  return {
    tone: merchantTones[item.id] ?? "gray",
    kind: value ? "Share of declined value" : "Share of declined attempts",
    title: `Merchant ${item.id}, ${item.name.toLowerCase()}`,
    stats: value
      ? [
          ["Declined value", money(item.declinedValue)],
          ["Of all declined value", percent(item.declinedValueShare)],
        ]
      : [
          ["Declined attempts", count(item.declined)],
          ["Of all declined attempts", percent(item.declineShare)],
        ],
    lead: {
      label: "Main decline reason",
      name: main.name,
      value: percent(item[`${main.id}${value ? "Value" : ""}`] / base),
      tone: tones[main.id],
    },
    bars: {
      title: value
        ? "Every reason, share of its declined value"
        : "Every reason, share of its declines",
      items: byReason(item, value ? "Value" : ""),
    },
    note: value
      ? `By count it holds ${percent(item.declineShare)} of declined attempts.`
      : `By value it holds ${percent(item.declinedValueShare)} of declined value.`,
  };
}

const reasonText = {
  details: "The card number, the expiry date or the card status is not valid.",
  risk: "The purchase looks unsafe. Some of these declines are correct.",
};
export function reasonHint(reason) {
  const top = table.reduce((a, b) => (b[reason.id] > a[reason.id] ? b : a));
  return {
    tone: tones[reason.id],
    kind: "Decline reason",
    title: reason.name,
    text:
      reasonText[reason.id] ??
      "The purchase is larger than the free part of the credit limit.",
    stats: [
      ["Declined attempts", count(all[reason.id])],
      ["Declined value", money(all[`${reason.id}Value`])],
    ],
    rows: [
      ["Of all attempts", percent(all[`${reason.id}Share`])],
      ["Of declined attempts", percent(all[reason.id] / all.declined)],
      [
        "Of declined value",
        percent(all[`${reason.id}Value`] / all.declinedValue),
      ],
      [
        "Most at one merchant",
        `${top.id}, ${percent(top[reason.id] / all[reason.id], 0)}`,
      ],
    ],
  };
}
export const approvedHint = {
  tone: "gray",
  kind: "Result",
  title: "Approved",
  stats: [
    ["Approved attempts", count(all.approved)],
    ["Approved value", money(all.approvedValue)],
  ],
  rows: [
    ["Of all attempts", percent(all.approvalRate)],
    ["Of all value", percent(all.valueRate)],
  ],
  note: "The rate by value is lower because larger purchases are declined more often.",
};

export const kpiHints = {
  approval: {
    tone: "blue",
    kind: "How it is calculated",
    title: "Approval by count",
    text: "Purchases the bank approved, divided by every purchase attempt with one of its credit cards.",
    formula: `${count(all.approved)} ÷ ${count(all.attempts)} = ${percent(all.approvalRate)}`,
    rows: [["By value", percent(all.valueRate)]],
  },
  drop: {
    tone: "red",
    kind: "Merchant D, approval by count",
    title: "The break in the second half",
    rows: [
      [`Weeks 1 to ${BREAK_WEEK - 1}`, percent(story.before.own.approvalRate)],
      [
        `Weeks ${BREAK_WEEK} to ${RELIEF_WEEK - 1}`,
        percent(story.during.own.approvalRate),
      ],
      [`Weeks ${RELIEF_WEEK} to 52`, percent(story.after.own.approvalRate)],
    ],
    note: "pp means percentage points, the difference between two rates.",
  },
};

const others = table.filter((item) => !["B", "D"].includes(item.id));
const extraRate = story.after.own.detailsShare - story.before.own.detailsShare;
export const noteHints = {
  protected: {
    tone: "teal",
    kind: "Limits of the plan",
    title: "A higher rate is not the goal by itself",
    list: [
      "A risky purchase that is declined counts as a good result",
      "Fraud and credit losses are read next to approval",
      "A test stops when losses pass the agreed limit",
    ],
  },
  others: {
    tone: "gray",
    kind: "Approval by count",
    title: "The other four merchants",
    bars: {
      items: others.map((item) => ({
        name: `${item.id}, ${item.name.split(" ")[0]}`,
        tone: "gray",
        share: item.approvalRate,
        value: percent(item.approvalRate),
      })),
    },
  },
  care: {
    tone: "gray",
    kind: "Definition",
    title: "What a decline does not show",
    list: [
      "Whether the customer paid later with another card",
      "Whether two attempts came from the same purchase",
      "Whether the purchase should have been approved",
    ],
  },
  gap: {
    tone: "blue",
    kind: `Weeks 1 to ${BREAK_WEEK - 1}`,
    title: "Card-details declines before the break",
    rows: [
      ["Merchant D", percent(story.before.own.detailsShare)],
      ["Other merchants", percent(story.before.peers.detailsShare)],
      [
        "Difference",
        points(story.before.own.detailsShare - story.before.peers.detailsShare),
      ],
      ["Declines a week", count(story.before.own.details / story.before.weeks)],
    ],
  },
  break: {
    tone: "red",
    kind: "Declines a week for card details",
    title: "How much the break adds",
    rows: [
      ["Before", count(story.before.own.details / story.before.weeks)],
      ["During", count(story.during.own.details / story.during.weeks)],
      ["After", count(story.after.own.details / story.after.weeks)],
    ],
    formula: `${points(extraRate)} × ${count(story.after.own.attempts / story.after.weeks)} attempts a week = ${count(extraRate * (story.after.own.attempts / story.after.weeks))}`,
  },
};

// ---- Charts --------------------------------------------------------------------
export function periodHint(period, lines, measure) {
  const total = byPeriod("all")[period - 1];
  return {
    tone: "blue",
    kind: `Weeks ${period * 4 - 3} to ${period * 4}`,
    title: `Period ${period}`,
    rows: lines.map((line) => {
      const rate = line.rows[period - 1][measure];
      const before = line.rows[period - 2]?.[measure];
      return [
        line.name,
        `${percent(rate)}${before === undefined ? "" : ` (${points(rate - before)})`}`,
      ];
    }),
    note: `${count(total.declined)} of ${count(total.attempts)} attempts declined.${period === 1 ? "" : " In brackets, the change from the period before."}`,
  };
}
export const phaseBarHint = (row) => {
  const peers = byPeriod("peers")[row.period - 1];
  return {
    tone:
      row.period * 4 < BREAK_WEEK
        ? "gray"
        : row.period * 4 < RELIEF_WEEK + 3
          ? "red"
          : "blue",
    kind: `Merchant D, weeks ${row.period * 4 - 3} to ${row.period * 4}`,
    title: `Period ${row.period}`,
    stats: [
      ["Card-details declines", percent(row.detailsShare)],
      ["Other merchants", percent(peers.detailsShare)],
    ],
    rows: [
      ["Declined for card details", count(row.details)],
      ["All attempts", count(row.attempts)],
      ["Approval", percent(row.approvalRate)],
    ],
  };
};
export const phaseHint = (name, phase, who) => {
  const s = phase[who];
  return {
    tone: who === "own" ? "blue" : "gray",
    kind: name,
    title: {
      own: "Merchant D",
      peers: "Other merchants",
      all: "All merchants",
    }[who],
    formula: `${count(s.approved)} ÷ ${count(s.attempts)} = ${percent(s.approvalRate)}`,
    bars: {
      title: "Why the rest was declined",
      items: byReason(s),
    },
  };
};
export const weekHint = (item, chart) => ({
  tone: { alert: "red", watch: "amber", normal: "blue" }[item.status],
  kind: `Merchant ${chart.merchant}, ${chart.name.toLowerCase()}`,
  title: `Week ${item.week}: ${item.status}`,
  stats: [
    ["Observed", percent(item.rate)],
    ["Baseline", percent(chart.center)],
  ],
  rows: [
    ["Warning line", percent(item.warning)],
    ["Alert line", percent(item.limit)],
    ["Attempts", count(item.attempts)],
  ],
  note: "Select the week to read the board on that date.",
});

// ---- Possible causes and fixes ------------------------------------------------
const cause = (title, text, example, note) => ({
  tone: "red",
  kind: "Possible cause",
  title,
  text,
  rows: [["Example", example]],
  note,
});
const fix = (title, text, example, note) => ({
  tone: "teal",
  kind: "Possible fix",
  title,
  text,
  rows: [["Example", example]],
  note,
});
export const causeHints = {
  "Saved cards are charged without a refresh": cause(
    "Old card data",
    "The merchant keeps the card saved for months. When the bank sends a new card, the saved number stops working.",
    "A card replaced in May is still charged in August",
    "Proof against it: declined cards are not older than approved ones.",
  ),
  "Automatic charges are not marked as such": cause(
    "Missing indicator",
    "A monthly charge is sent as if the customer were present, so the bank expects data that nobody typed.",
    "The bank waits for a security code that does not come",
    "Proof against it: the indicator is present in the declined messages.",
  ),
  "Customers replaced or locked their cards": cause(
    "The card is no longer active",
    "The decline is correct for that card, but the customer still wants to pay the bill.",
    "A lost card is locked, and the bill keeps using it",
  ),
  "The update service does not cover some cards": cause(
    "Gap in coverage",
    "Networks offer services that tell a merchant about a new card. Some cards are not included.",
    "One card type updates, another does not",
  ),
  "A route or message format changed": cause(
    "Technical change",
    "The processor sends the purchase through a different path, and one field arrives empty or in another format.",
    "The expiry date arrives as month and year in the wrong order",
    "Proof against it: no release and no new route in those weeks.",
  ),
  "A billing release changed what is sent": cause(
    "New version at the merchant",
    "An update of the billing system can change which card is charged or which fields are filled.",
    "The new version charges the first saved card, not the latest",
    "Proof against it: both versions are declined at the same rate.",
  ),
  "A validation rule became stricter": cause(
    "Change inside the bank",
    "The bank starts to decline a mismatch that it accepted before.",
    "A small difference in the expiry date is now declined",
    "Proof against it: other merchants would show the same step.",
  ),
  "Many cards expired at the same time": cause(
    "Expiry date",
    "A group of cards issued together also expires together.",
    "Cards with the same expiry month fail in the same week",
    "It would not explain why the rate eased later.",
  ),
  "Update details before each charge": fix(
    "Refresh before charging",
    "Ask for the current card data a few days before the bill is charged.",
    "The number changes, the customer does nothing",
    "Test on half of the customers first.",
  ),
  "Correct the indicator in the message": fix(
    "Mark the charge correctly",
    "Tell the bank that the customer agreed earlier and is not present now.",
    "First purchase by the customer, then charges by the merchant",
  ),
  "Ask the customer to confirm the card": fix(
    "One clear message",
    "Send the customer to a safe page to confirm or replace the card before the bill is late.",
    "A message in the app three days before the charge",
  ),
  "Add a second source of updates": fix(
    "Another way to refresh",
    "Combine the network service with card updates from the bank or from the customer.",
    "Cards without automatic updates receive a message",
  ),
  "Correct or reverse the change": fix(
    "Go back safely",
    "Return a small part of the volume to the earlier route and compare.",
    "One in ten charges uses the earlier format for a week",
  ),
  "Correct the release in stages": fix(
    "Repair in steps",
    "Correct one group of bills, measure, then extend.",
    "Bills due on Monday first, the others a week later",
  ),
  "Test the rule and adjust it": fix(
    "Compare two versions of the rule",
    "Apply the earlier rule to a small group with a loss limit.",
    "Two similar groups, one difference",
    "Risk rules never change only to raise approval.",
  ),
  "Remind customers earlier": fix(
    "Reminder before the expiry date",
    "Tell the customer before the card expires, not after the bill fails.",
    "A message in the month before the expiry date",
  ),
};

// ---- Available credit and risk ----------------------------------------------------
export const leverRowHint = (item) => ({
  tone: item.id === "B" ? "amber" : "gray",
  kind: "Declines for available credit",
  title: `Merchant ${item.id}, ${item.name.toLowerCase()}`,
  stats: [
    ["Declined attempts", count(item.credit)],
    ["Average declined purchase", money(item.creditValue / item.credit)],
  ],
  rows: [
    ["Share of its declines", percent(item.credit / item.declined)],
    ["Share of its attempts", percent(item.creditShare)],
    ["Average purchase, all attempts", money(item.averageValue)],
  ],
  note: "Declined purchases are larger than the average, which points to the size of the purchase.",
});
export const leverHints = {
  large: {
    tone: "amber",
    kind: "When it applies",
    title: "Large purchases",
    text: "The customer is present and wants to finish the purchase, so the options must appear at checkout.",
    list: ["Pay a part with another method", "Divide the amount in payments"],
    note: "Merchant B is the first place to test.",
  },
  automatic: {
    tone: "amber",
    kind: "When it applies",
    title: "Automatic charges",
    text: "The customer is not present. Credit becomes free again when the card bill is paid.",
    list: [
      "Charge shortly after the bill is paid",
      "Stop after a fixed number of attempts",
    ],
    note: "Merchants A and D charge saved cards.",
  },
  risk: {
    tone: "teal",
    kind: "Why it goes last",
    title: "Risk checks",
    text: "The data shows a decline, not whether it was right. Confirmed fraud and customer reports are needed first.",
    rows: [
      ["Declined attempts", count(all.risk)],
      ["Declined value", money(all.riskValue)],
    ],
  },
};
export const concept = {
  free: {
    tone: "gray",
    kind: "Invented example",
    title: "$300 of the limit is free",
    text: "The rest of the credit limit is already used by earlier purchases.",
  },
  missing: {
    tone: "red",
    kind: "Invented example",
    title: "$120 is missing",
    formula: "$420 − $300 = $120",
    text: "The whole purchase is declined, not only the missing part.",
  },
  first: {
    tone: "amber",
    kind: "Invented example",
    title: "The first payment",
    formula: "$420 ÷ 3 = $140",
    text: "It uses $140 of the $300 that is free. The other $160 stays available.",
  },
  later: {
    tone: "gray",
    kind: "Invented example",
    title: "A later payment",
    text: "It needs its own credit decision, a clear date and the full cost shown before the customer accepts.",
  },
};

// ---- Projects ---------------------------------------------------------------------
const lead = projects();
const best = {
  points: Math.max(...lead.map((item) => item.points)),
  contribution: Math.max(...lead.map((item) => item.contribution)),
};
export const projectHint = (item) => ({
  tone: item.term === "short" ? "blue" : "gray",
  kind: `Rank ${item.rank} of ${lead.length}, merchant ${item.merchant}`,
  title: item.name,
  stats: [
    ["Impact index", item.impact.toFixed(0)],
    ["Priority", item.priority.toFixed(1)],
  ],
  rows: [
    [
      `Approval gain, ${points(item.points, 2)}`,
      `${(40 * (item.points / best.points)).toFixed(1)} of 40`,
    ],
    [
      `Contribution, ${money(item.contribution)}`,
      `${(40 * (item.contribution / best.contribution)).toFixed(1)} of 40`,
    ],
    [
      `Confidence, ${percent(item.confidence, 0)}`,
      `${(20 * item.confidence).toFixed(1)} of 20`,
    ],
  ],
  formula: `${item.impact.toFixed(1)} ÷ ${item.effort} sprints = ${item.priority.toFixed(1)}`,
  note: item.note,
});
export const economicsHint = (item) => ({
  tone: item.term === "short" ? "blue" : "gray",
  kind: `Rank ${item.rank}, merchant ${item.merchant}`,
  title: item.name,
  rows: [
    [
      "Recovered purchases",
      `${money(item.eligible)} × ${percent(item.recovery, 0)} = ${money(item.recoveredValue)}`,
    ],
    [
      "Contribution",
      `${money(item.recoveredValue)} × ${percent(MARGIN, 0)} = ${money(item.contribution)}`,
    ],
    [
      "Build cost",
      `${item.effort} sprints × ${money(SPRINT_COST)} = ${money(item.cost)}`,
    ],
    ["Payback", months(item.payback)],
    ["Approval gain", points(item.points, 2)],
  ],
  note: "Recovery is an assumption. A controlled test replaces it.",
});
export const planHint = {
  tone: "blue",
  kind: "Total",
  title: "All six projects",
  rows: [
    ["Recovered purchases", money(plan.recoveredValue)],
    ["Contribution a year", money(plan.contribution)],
    ["Effort", `${plan.effort} sprints`],
    ["Approval gain", points(plan.points, 2)],
  ],
  formula: `${money(plan.cost)} ÷ ${money(plan.contribution)} × 12 = ${months(plan.payback)}`,
};
const columnHint = (title, text, formula) => ({
  tone: "blue",
  kind: "What the column means",
  title,
  text,
  formula,
});
export const columnHints = [
  null,
  null,
  columnHint(
    "Declined value it can reach",
    "Purchases declined in the year for the reason this project works on, only at its merchants.",
  ),
  columnHint(
    "Assumed recovery",
    "The part of those purchases that would be approved. It is a planning input, not a measurement.",
  ),
  columnHint(
    "Recovered purchases",
    "What customers would buy, not what the bank earns.",
    "Declined value × assumed recovery",
  ),
  columnHint(
    "Contribution a year",
    "What is left for the bank after the variable costs of a purchase.",
    `Recovered purchases × ${percent(MARGIN, 0)}`,
  ),
  columnHint(
    "Build cost",
    "Team time until the first version that can be measured.",
    `Sprints × ${money(SPRINT_COST)}`,
  ),
  columnHint(
    "Payback",
    "Months until the contribution covers the build cost.",
    "Build cost ÷ contribution × 12",
  ),
];
const stages = ["Discovery", "Months 1 to 3", "Months 4 to 6"];
const roadText = {
  route: [
    ["Engineering", "The week and the message field where the change starts"],
    ["Engineering", "Declines at merchant D return to the earlier level"],
    ["Data", "A change like this is seen in the first week"],
  ],
  refresh: [
    ["Data", "Old cards are declined more often than recent ones"],
    ["Partnerships", "Two equal groups, one with refreshed cards"],
    ["Product", "The gain holds for eight weeks"],
  ],
  timing: [
    ["Data", "The days when card bills are paid"],
    ["Product", "No more than the agreed number of attempts"],
    ["Product", "The gain holds and complaints do not grow"],
  ],
  reminder: [
    ["Legal and service", "Customers agreed to receive the message"],
    null,
    ["Product", "Fewer declines than in the group without a reminder"],
  ],
  split: [
    ["Credit and design", "Customers can explain the cost in their own words"],
    null,
    ["Product and credit", "Losses stay under the limit during the pilot"],
  ],
  rules: [
    ["Risk", "Enough confirmed cases to compare the rule"],
    null,
    ["Risk", "The same losses with fewer correct purchases declined"],
  ],
};
export const roadHint = (item, stage) => {
  const [owner, evidence] = roadText[item.id][stage];
  return {
    tone: stage === 1 ? "blue" : stage === 2 ? "teal" : "gray",
    kind: stages[stage],
    title: item.name,
    rows: [
      ["Leads", owner],
      ["Ready when", evidence],
      ["Full effort", `${item.effort} sprints`],
    ],
  };
};

// ---- Routine, goals and limits -------------------------------------------------------
const stepHint = (title, list, output) => ({
  tone: "blue",
  kind: "Inside this step",
  title,
  list,
  rows: [["Result", output]],
});
export const routineHints = {
  Detect: stepHint(
    "Detect",
    [
      "One chart for each merchant",
      "Its own first 24 weeks are the baseline",
      "Alert beyond the limit, or three weeks on watch",
    ],
    "A dated alert",
  ),
  Assign: stepHint(
    "Assign",
    [
      "Read the decline reason first",
      "Ask merchant, processor and bank what changed",
      "Choose who can correct it",
    ],
    "One owner with a name",
  ),
  Act: stepHint(
    "Act",
    [
      "Reverse a change when there is a clear one",
      "If not, test a fix on a small group",
      "Write the stop rule before starting",
    ],
    "An action with a date",
  ),
  Inform: stepHint(
    "Inform",
    [
      "What we know and what we do not know",
      "What the merchant can check",
      "When the next message comes",
    ],
    "A message a person approved",
  ),
  Review: stepHint(
    "Review",
    [
      "Four normal weeks in a row",
      "Cause confirmed or still open",
      "Rule or alert improved",
    ],
    "A closed case and a lesson",
  ),
};
const now = summarize(select({ from: 40 }));
const latestD = summarize(select({ from: 40, merchant: "D" }));
export const goalHints = {
  "Approval by count": {
    tone: "blue",
    kind: "Starting point, weeks 40 to 52",
    title: "Approval by count",
    formula: `${count(now.approved)} ÷ ${count(now.attempts)} = ${percent(now.approvalRate)}`,
    rows: [["Proposed gain", points(0.015)]],
    note: "Measured on all attempts of the next six months, not on the best month.",
  },
  "Approval by value": {
    tone: "blue",
    kind: "Starting point, weeks 40 to 52",
    title: "Approval by value",
    formula: `${money(now.approvedValue)} ÷ ${money(now.value)} = ${percent(now.valueRate)}`,
    rows: [["Proposed gain", points(0.015)]],
    note: "It prevents a gain made only of small purchases.",
  },
  "Card details at merchant D": {
    tone: "red",
    kind: "Starting point, weeks 40 to 52",
    title: "Card details at merchant D",
    formula: `${count(latestD.details)} ÷ ${count(latestD.attempts)} = ${percent(latestD.detailsShare)}`,
    rows: [
      ["Level before the break", percent(story.before.own.detailsShare)],
      ["Other merchants", percent(story.year.peers.detailsShare)],
    ],
  },
  "Risk quality": {
    tone: "teal",
    kind: "The goal that protects the others",
    title: "Risk quality",
    list: [
      "Fraud reported by customers",
      "Purchases that are never paid",
      "Both compared with the group outside the test",
    ],
    note: "Losses appear weeks later, so this goal is read last.",
  },
};
export const limitHints = {
  rule: {
    tone: "teal",
    kind: "Why",
    title: "Risk rules stay",
    text: "Accepting bad purchases raises approval today and losses in two months.",
  },
  repeat: {
    tone: "teal",
    kind: "Why",
    title: "Repeats have a cap",
    text: "Many attempts on the same card annoy the customer, cost money and can look like fraud.",
  },
  owner: {
    tone: "teal",
    kind: "Why",
    title: "Every case has an owner",
    text: "Three companies take part in one purchase. Without a name, each one waits for the others.",
  },
};

// ---- Analyst and decision ---------------------------------------------------------------
export const systemHints = {
  "is-public": {
    tone: "blue",
    kind: "On this site",
    title: "The same question, the same answer",
    text: "Everything runs in the browser. When no rule matches, it says so and calculates nothing.",
  },
  "is-live": {
    tone: "gray",
    kind: "Optional, in the repository",
    title: "A real language model",
    text: "The server checks each request, limits the rounds and keeps the key. The browser never receives it.",
  },
  answer: {
    tone: "blue",
    kind: "Why it matters",
    title: "Evidence next to the text",
    text: "Anyone can compare the sentence with the numbers that the tool returned.",
  },
  limits: {
    tone: "red",
    kind: "By design",
    title: "No tool can do this",
    text: "The five tools only read and calculate. There is no function that writes, sends or approves.",
  },
};
const toolHint = (title, input, output, example) => ({
  tone: "blue",
  kind: "Read-only tool",
  title,
  rows: [
    ["Input", input],
    ["Returns", output],
  ],
  note: `Try: ${example}`,
});
export const toolHints = {
  get_approval_summary: toolHint(
    "Approval summary",
    "One merchant or all",
    "Approval by count and value, with reasons",
    "How is approval at merchant B?",
  ),
  explain_merchant_d: toolHint(
    "Merchant D",
    "None",
    "Three phases against the other merchants",
    "Why did merchant D fall in week 31?",
  ),
  simulate_prevention: toolHint(
    "Prevention scenario",
    "Coverage and success, 0 to 100",
    "Approval before and after",
    "What if success on card details is 30%?",
  ),
  get_weekly_signals: toolHint(
    "Weekly signals",
    "Week 25 to 52",
    "Status of each merchant on that week",
    "Which merchants are in alert in week 35?",
  ),
  rank_projects: toolHint(
    "Project ranking",
    "None",
    "Six projects with every input of the index",
    "Which project should start first?",
  ),
};
const first = lead.filter((item) => item.term === "short");
const sum = (key) => first.reduce((total, item) => total + item[key], 0);
export const askHints = {
  "Approve discovery": {
    tone: "blue",
    kind: "What is at stake",
    title: "First three projects",
    rows: [
      ["Recovered purchases", money(sum("recoveredValue"))],
      [
        "Share of the plan",
        percent(sum("contribution") / plan.contribution, 0),
      ],
      ["Approval gain", points(sum("points"), 2)],
    ],
    note: "Two weeks of discovery decide whether these numbers can be believed.",
  },
  "Name the owners": {
    tone: "blue",
    kind: "Time to reserve",
    title: `${sum("effort")} sprints in total`,
    rows: first.map((item) => [item.name, `${item.effort} sprints`]),
  },
  "Agree the stop rules": {
    tone: "red",
    kind: "Why before the test",
    title: "A limit is easier to agree today",
    text: "After the first good week, everyone finds a reason to continue. A written limit removes the discussion.",
  },
};
