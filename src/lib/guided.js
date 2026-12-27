import { createGuide, readPercents } from "./guided-core.js";
import {
  count,
  merchants,
  money,
  percent,
  points,
  scenarioDefaults,
  WEEKS,
} from "./model.js";
import { toolkit } from "./tools.js";

const names = {
  A: /merchant a\b|grocer/i,
  B: /merchant b\b|electronic/i,
  C: /merchant c\b|fashion/i,
  D: /merchant d\b|utilit|bills?\b/i,
  E: /merchant e\b|mobility/i,
  F: /merchant f\b|health|pharmac/i,
};
const findMerchant = (question) =>
  Object.keys(names).find((id) => names[id].test(question)) ?? "all";

const intents = [
  {
    topic: "Prevention scenario",
    match: [
      /scenario|simulat|calculate|what if|how would/i,
      /coverage|success|recover|prevent|effective/i,
      /\d\s*(?:%|percent)/i,
    ],
    plan(question) {
      const given = readPercents(question, {
        coverage: ["coverage", "reach"],
        details: ["detail", "success", "effective"],
        credit: ["available credit", "balance", "limit"],
      });
      const { coverage, details, credit } = scenarioDefaults;
      return [
        {
          name: "simulate_prevention",
          args: {
            coverage,
            details,
            credit,
            ...given,
            merchant: findMerchant(question),
          },
        },
      ];
    },
    explain: (r, a) =>
      `With ${a.coverage}% coverage, ${a.details}% success on card-details declines and ${a.credit}% on available-credit declines, approval at ${r.scope.charAt(0).toLowerCase() + r.scope.slice(1)} moves from ${percent(r.approvalBefore)} to ${percent(r.approvalAfter)}. That is ${count(r.additionalApprovals)} more approvals on the same attempts, worth ${money(r.recoveredValue)} in purchases and about ${money(r.contributionAtSixPercent)} in assumed contribution. Risk rules do not change in this scenario. It is a calculation on synthetic data, not a forecast.`,
  },
  {
    topic: "Merchant D",
    match: [
      /merchant d\b|utilit/i,
      /week 31|break|drop|fell|fall|dropped|deteriorat|worse|weak(?:er|est)?/i,
      /why|cause|explain|reason|happened/i,
    ],
    plan: () => [{ name: "explain_merchant_d" }],
    explain(r) {
      const [before, during, after] = r.phases;
      return `Merchant D has two problems. The first was always there: before week ${r.breakWeek}, ${percent(before.cardDetailsRate)} of its attempts failed on card details, against ${percent(before.otherMerchants)} at the other merchants. The second started in week ${r.breakWeek}, when the rate rose to ${percent(during.cardDetailsRate)}. From week ${r.partialRecoveryWeek} it eased to ${percent(after.cardDetailsRate)}, still above the earlier level. The data shows when and where. It does not show the cause, so the next step is to compare message formats, saved-card updates and releases around week ${r.breakWeek}.`;
    },
  },
  {
    topic: "Weekly signals",
    match: [
      /signal|alert|monitor|weekly|week \d+|control/i,
      /status|today|now|board/i,
    ],
    plan(question) {
      const asked = Number(question.match(/week (\d{1,2})/i)?.[1]);
      return [
        {
          name: "get_weekly_signals",
          args: { week: asked >= 25 && asked <= WEEKS ? asked : WEEKS },
        },
      ];
    },
    explain(r) {
      const alerts = r.board.filter((row) => row.status === "alert");
      const watch = r.board.filter((row) => row.status === "watch");
      return `At the close of week ${r.week}, ${alerts.length ? `${alerts.map((row) => `merchant ${row.merchant} is in alert (${points(row.changeFromBaseline)} against its baseline)`).join("; ")}` : "no merchant is in alert"}. ${watch.length ? `On watch: ${watch.map((row) => row.merchant).join("; ")}. ` : ""}The rule compares each merchant with its own first 24 weeks. An alert opens an investigation. It does not prove a cause.`;
    },
  },
  {
    topic: "Project ranking",
    match: [
      /project|plan|priorit|rank|roadmap/i,
      /first|next|start|should we|recommend/i,
      /effort|payback|sprint/i,
    ],
    plan: () => [{ name: "rank_projects" }],
    explain(r) {
      const [a, b, c] = r.projects;
      return `Start with "${a.project}" at merchant ${a.merchant}: ${a.sprints} sprints for an assumed gain of ${a.approvalPoints.toFixed(2)} points of approval. Next come "${b.project}" and "${c.project}". The ranking combines approval gain, contribution and confidence, and compares them with the effort in sprints. Recovery rates are assumptions, so each project needs a small controlled test before it grows.`;
    },
  },
  {
    topic: "Approval overview",
    match: [
      /approval|approved|declin|attempt/i,
      /overview|summary|data show|how (?:is|are)|rate|reason/i,
      /merchant [a-f]\b|grocer|electronic|fashion|mobility|pharmac/i,
    ],
    plan: (question) => [
      {
        name: "get_approval_summary",
        args: { merchant: findMerchant(question) },
      },
    ],
    explain(r) {
      const parts = [
        ["card details", r.cardDetailsShare],
        ["available credit", r.availableCreditShare],
        ["risk checks", r.riskChecksShare],
      ].sort((a, b) => b[1] - a[1]);
      const lead = `${r.scope}: ${percent(r.approvalByCount)} of ${count(r.attempts)} attempts were approved, or ${percent(r.approvalByValue)} by value. Most declines come from ${parts[0][0]} (${percent(parts[0][1], 0)}), then ${parts[1][0]} (${percent(parts[1][1], 0)}) and ${parts[2][0]} (${percent(parts[2][1], 0)}).`;
      if (!r.merchants)
        return `${lead} Some of these declines are correct, so the goal is not 100% approval.`;
      const by = (key) =>
        r.merchants.reduce((a, b) => (b[key] > a[key] ? b : a));
      return `${lead} Merchant ${by("shareOfDeclines").merchant} has the most declined attempts, while merchant ${by("shareOfDeclinedValue").merchant} has the most declined value. Counting attempts and counting money point to different problems.`;
    },
  },
];

export const suggestions = [
  "What does the approval data show?",
  "What happened at merchant D?",
  "What if coverage is 40% and success on card details is 30%?",
  "Which merchants are in alert at week 36?",
  "Which project should start first?",
];
export const merchantCount = merchants.length;
export const guide = createGuide({
  intents,
  toolkit,
  boundary:
    "The analyst is read-only: it cannot approve payments, change rules, contact merchants or send messages.",
  topics: [
    "approval by merchant and reason",
    "the change at merchant D",
    "prevention scenarios",
    "weekly signals",
    "the action plan",
  ],
});
