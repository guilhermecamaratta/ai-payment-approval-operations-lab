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
  select,
  summarize,
} from "../lib/model.js";

const all = summarize();
const table = merchantTable();
const D = table.find((row) => row.id === "D");
const B = table.find((row) => row.id === "B");
const story = focusStory();
const plan = planTotals();
const list = projects();
const latest = summarize(select({ from: 40 }));

export const groups = [
  "Summary",
  "Merchants",
  "Diagnosis",
  "Plan",
  "Analyst",
  "Decision",
];
export const sources = {
  data: {
    title: "Synthetic payment attempts",
    kind: "Generated data",
    text: "Six fictional merchants over 52 weeks, produced from a fixed seed in src/data/dataset.js.",
    limit: "Describes no real merchant, issuer or customer.",
  },
  model: {
    title: "Approval and decline model",
    kind: "Calculation",
    text: "Rates are ratios of totals in src/lib/model.js. The lab, the monitoring page and the analyst use the same functions.",
    limit: "Counts attempts, not unique customers.",
  },
  assumption: {
    title: "Recovery, margin and effort",
    kind: "Assumption",
    text: "Recovery rates, a 6% contribution margin and $6,000 per sprint are planning inputs.",
    limit: "None of them was measured.",
  },
  judgement: {
    title: "Operations judgement",
    kind: "Recommendation",
    text: "Ranking of causes, owners and sequence are proposals by the author.",
    limit: "No action was executed.",
  },
};

export const slides = [
  {
    slug: "summary",
    group: "Summary",
    tag: "Four answers on one page",
    minutes: 1.5,
    title: `The bank approves ${percent(all.approvalRate)} of credit card purchases. Merchant D drives declines by count, merchant B by value`,
    points: [
      `Approval: ${percent(all.approvalRate)} by count and ${percent(all.valueRate)} by value.`,
      `Merchant D holds ${percent(D.declineShare, 0)} of declined attempts, mostly for card details.`,
      `Merchant B holds ${percent(B.declinedValueShare, 0)} of declined value, mostly for available credit.`,
      `The plan starts with two projects at merchant D and one for automatic charges.`,
    ],
    source:
      "Fictional bank, 52 weeks. Approval rate = approved purchase attempts ÷ all purchase attempts.",
    notes:
      "Say the two problems in one breath: D by count, B by value. The rest of the deck explains why they need different answers.",
    sources: ["data", "model"],
  },
  {
    slug: "merchants",
    group: "Merchants",
    tag: "Where approval is lost",
    minutes: 1,
    title:
      "Six merchants, two stories: one sets the rate, another holds the money",
    points: [
      `Merchant D: ${percent(D.attemptShare, 0)} of attempts, ${percent(D.approvalRate)} approved.`,
      `Merchant B: ${percent(B.attemptShare, 0)} of attempts, but an average purchase of ${money(B.averageValue)}.`,
      "The other four approve about nine in ten attempts.",
    ],
    source:
      "Synthetic attempts, 52 weeks. Main reason = largest decline reason by count.",
    notes:
      "Read the table by column, not by row. Compare share of attempts with share of declined value.",
    sources: ["data", "model"],
  },
  {
    slug: "declines",
    group: "Diagnosis",
    tag: "What is being declined",
    minutes: 1.5,
    title: "Counting attempts and counting money point to different problems",
    points: [
      `${count(all.declined)} declined attempts, worth ${money(all.declinedValue)}.`,
      `By count, card details and available credit weigh almost the same.`,
      `By value, available credit is ${percent(all.creditValue / all.declinedValue, 0)} of the total.`,
      "A declined attempt is not a lost sale. Some customers try again and succeed.",
    ],
    source:
      "Synthetic attempts, 52 weeks. Bars 1 and 2 cover declines only. Bar 3 covers all attempts.",
    notes:
      "Check that everyone reads the denominator of each bar before comparing them.",
    sources: ["data", "model"],
  },
  {
    slug: "merchant-d",
    group: "Diagnosis",
    tag: "The main case",
    minutes: 2,
    title: `Merchant D: an old gap, a break in week ${BREAK_WEEK} and only a partial recovery`,
    points: [
      `Before week ${BREAK_WEEK}: ${percent(story.before.own.detailsShare)} of attempts failed on card details, against ${percent(story.before.peers.detailsShare)} elsewhere.`,
      `Weeks ${BREAK_WEEK} to ${RELIEF_WEEK - 1}: ${percent(story.during.own.detailsShare)}.`,
      `From week ${RELIEF_WEEK}: ${percent(story.after.own.detailsShare)}. Better, but not back to the earlier level.`,
    ],
    source:
      "Synthetic attempts. Card-details declines ÷ all merchant D attempts, by four-week period.",
    notes:
      "The trap is to celebrate the recovery. The earlier gap is still there and needs its own project.",
    sources: ["data", "model"],
  },
  {
    slug: "hypotheses",
    group: "Diagnosis",
    tag: "Possible causes",
    minutes: 1.5,
    title:
      "Two problems at merchant D, and the evidence that would separate the causes",
    points: [
      "The old gap points to saved cards that are not refreshed before a charge.",
      `The break points to something that changed around week ${BREAK_WEEK}.`,
      "The order reflects judgement. The data shows when and where, not why.",
    ],
    source: "Order is a qualitative assessment, not a measured probability.",
    notes:
      "For each cause, name the evidence that would prove it wrong. That keeps the discussion useful.",
    sources: ["judgement", "data"],
  },
  {
    slug: "levers",
    group: "Diagnosis",
    tag: "Beyond merchant D",
    minutes: 1.5,
    title:
      "Available credit and risk checks need different, more careful answers",
    points: [
      "Credit declines depend on the bill date, purchase size and customer choice.",
      "Risk declines can be correct. Start with confirmed outcomes.",
      "Split payment is a product concept, not an existing feature.",
    ],
    source:
      "Synthetic attempts. The split payment example uses round, invented values.",
    notes: "The aim is to help valid payments pass, not to approve everything.",
    sources: ["data", "judgement"],
  },
  {
    slug: "economics",
    group: "Plan",
    tag: "Six projects",
    minutes: 1.5,
    title: `The plan recovers about ${money(plan.recoveredValue)} in purchases a year and pays back in ${Math.round(plan.payback)} months`,
    points: [
      `Assumed contribution: ${money(plan.contribution)} a year.`,
      `Build cost: ${money(plan.cost)} for ${plan.effort} team sprints.`,
      "Merchant D declines are divided between two projects, so nothing is counted twice.",
      "Recovery rates are assumptions to be replaced by test results.",
    ],
    source:
      "Recovery, 6% margin and $6,000 per sprint are assumptions. Run costs are not included.",
    notes:
      "Call these numbers what they are: a way to compare projects, not a budget.",
    sources: ["data", "assumption", "model"],
  },
  {
    slug: "priority",
    group: "Plan",
    tag: "What goes first",
    minutes: 1,
    title:
      "Approval, contribution and confidence set the impact. Effort sets the order",
    points: list.map(
      (item) =>
        `${item.rank}. ${item.name}: priority ${item.priority.toFixed(1)}.`,
    ),
    source:
      "Index built for this study. Weights are a choice and can be challenged.",
    notes:
      "The method is simple on purpose. If someone disagrees with the order, ask which weight they would change.",
    sources: ["assumption", "model"],
  },
  {
    slug: "roadmap",
    group: "Plan",
    tag: "Three and six months",
    minutes: 1.5,
    title: "Discovery confirms the cause. Priority decides what is built first",
    points: [
      "Months 1 to 3: the two merchant D projects and charge timing.",
      "Months 4 to 6: reminders, split payment and risk rules.",
      "Nothing expands without a controlled comparison.",
    ],
    source: "Planning estimates. Named teams would need to confirm capacity.",
    notes: "Point out the empty cells. Medium-term work waits on purpose.",
    sources: ["judgement"],
  },
  {
    slug: "routine",
    group: "Plan",
    tag: "How the team works",
    minutes: 1.5,
    title:
      "A short routine turns a signal into an owner, an action and a lesson",
    points: [
      "Detect, assign, act, inform and review.",
      `Goal: raise approval by count from ${percent(latest.approvalRate)} to ${percent(latest.approvalRate + 0.015)} in six months.`,
      "Fraud and credit losses must not grow.",
    ],
    source: `Baseline: last 13 weeks. Targets of ${points(0.015)} are proposals, not results.`,
    notes:
      "The last goal protects all the others. Approval gained by accepting bad payments does not count.",
    sources: ["data", "judgement"],
  },
  {
    slug: "ai-analyst",
    group: "Analyst",
    tag: "Implemented in this repository",
    minutes: 1.5,
    title: "The analyst explains the numbers. It cannot touch a payment",
    points: [
      "Public site: fixed rules and templates, with no AI model.",
      "Local option: a language model that can only call five read-only tools.",
      "Both paths validate arguments and show the evidence they used.",
    ],
    source: "Architecture of the code in src/lib and server.",
    notes:
      "Say clearly that the public demo is deterministic. The live mode needs the operator's own key.",
    sources: ["model"],
  },
  {
    slug: "decision",
    group: "Decision",
    tag: "The request",
    minutes: 0.5,
    title: "Start with merchant D, protect risk quality and measure every step",
    points: [
      "Approve discovery for the first three projects.",
      "Name one owner for each project.",
      "Agree the stop rules before the first test.",
    ],
    source:
      "Personal product study by Guilherme Camaratta. All data is synthetic.",
    notes:
      "End with the three decisions. Leave the monitoring page open for questions.",
    sources: ["judgement"],
  },
].map((slide, index) => ({ ...slide, number: index + 1 }));

export const minutesLabel = (value) => {
  const whole = Math.floor(value);
  return `${whole ? `${whole} min` : ""}${value % 1 ? `${whole ? " " : ""}30 s` : ""}`;
};
export const totalMinutes = slides.reduce(
  (sum, slide) => sum + slide.minutes,
  0,
);
