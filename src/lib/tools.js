import { createToolkit, percentArg, schema } from "./toolkit.js";
import {
  BREAK_WEEK,
  RELIEF_WEEK,
  WEEKS,
  focusStory,
  merchantTable,
  merchants,
  monitoringBoard,
  preventionScenario,
  projects,
  scenarioDefaults,
  select,
  summarize,
} from "./model.js";

const round = (n, digits = 3) =>
  n === null ? null : Number(n.toFixed(digits));

const merchantArg = {
  type: "string",
  enum: ["all", ...merchants.map((item) => item.id)],
  description: "all, or one merchant letter",
};
const scopeName = (id = "all") => {
  const found = merchants.find((item) => item.id === id);
  return found ? `Merchant ${found.id}, ${found.name}` : "All six merchants";
};

export const toolkit = createToolkit([
  {
    name: "get_approval_summary",
    description:
      "Read synthetic approval by count and by value, plus declines by reason, for all merchants or for one merchant (A to F).",
    parameters: schema({
      merchant: merchantArg,
    }),
    run({ merchant = "all" }) {
      const s = summarize(select({ merchant }));
      const found = merchants.find((item) => item.id === merchant);
      const table = merchantTable();
      return {
        provenance: "synthetic, 52 weeks",
        scope: scopeName(merchant),
        attempts: s.attempts,
        approvalByCount: round(s.approvalRate),
        approvalByValue: round(s.valueRate),
        declines: s.declined,
        cardDetailsShare: round(s.details / s.declined),
        availableBalanceShare: round(s.balance / s.declined),
        riskChecksShare: round(s.risk / s.declined),
        ...(found
          ? {}
          : {
              merchants: table.map((row) => ({
                merchant: `${row.id} (${row.name})`,
                approval: round(row.approvalRate),
                shareOfDeclines: round(row.declineShare),
                shareOfDeclinedValue: round(row.declinedValueShare),
                mainReason: row.mainReason.name,
              })),
            }),
      };
    },
  },
  {
    name: "explain_merchant_d",
    description:
      "Compare card-details declines at merchant D with the other merchants before, during and after the week 31 change.",
    parameters: schema(),
    run() {
      const s = focusStory();
      const phase = (p) => ({
        cardDetailsRate: round(p.own.detailsShare),
        otherMerchants: round(p.peers.detailsShare),
        approval: round(p.own.approvalRate),
      });
      return {
        provenance: "synthetic",
        breakWeek: BREAK_WEEK,
        partialRecoveryWeek: RELIEF_WEEK,
        phases: [
          { phase: "before", ...phase(s.before) },
          { phase: "during", ...phase(s.during) },
          { phase: "after", ...phase(s.after) },
        ],
        cause: "not established by this data",
      };
    },
  },
  {
    name: "simulate_prevention",
    description:
      "Calculate approval if part of the existing declines were prevented. Attempts stay the same; no retries are added.",
    parameters: schema(
      {
        coverage: percentArg("Share of eligible declines the action reaches"),
        details: percentArg("Success rate on card-details declines"),
        balance: percentArg("Success rate on available-balance declines"),
        merchant: merchantArg,
      },
      ["coverage", "details", "balance", "merchant"],
    ),
    run({ merchant, ...rates }) {
      const r = preventionScenario({ ...rates, risk: 0 }, select({ merchant }));
      return {
        status: "illustrative scenario, not a forecast",
        scope: scopeName(merchant),
        approvalBefore: round(r.base.approvalRate),
        approvalAfter: round(r.approvalRate),
        additionalApprovals: round(r.approvals, 0),
        recoveredValue: round(r.value, 0),
        contributionAtSixPercent: round(r.contribution, 0),
        remainingDeclines: round(r.remaining, 0),
        riskRules: "unchanged",
      };
    },
  },
  {
    name: "get_weekly_signals",
    description:
      "Read the monitoring board at the close of a week: approval over the last four weeks against each merchant's own baseline.",
    parameters: schema(
      {
        week: {
          type: "number",
          minimum: 25,
          maximum: WEEKS,
          description: "Week number, 25 to 52",
        },
      },
      ["week"],
    ),
    run({ week }) {
      const at = Math.round(week);
      return {
        week: at,
        rule: "alert below three standard errors, or three weeks in a row below two",
        board: monitoringBoard(at).map((row) => ({
          merchant: `${row.id} (${row.name})`,
          lastFourWeeks: round(row.recent),
          changeFromBaseline: round(row.change),
          status: row.status,
        })),
      };
    },
  },
  {
    name: "rank_projects",
    description:
      "Read the ranked action plan with assumed recovery, contribution, effort and payback.",
    parameters: schema(),
    run: () => ({
      status: "ranking based on declared assumptions",
      projects: projects().map((p) => ({
        rank: p.rank,
        project: p.name,
        merchant: p.merchant,
        approvalPoints: round(p.points * 100, 2),
        contribution: round(p.contribution, 0),
        sprints: p.effort,
        paybackMonths: round(p.payback, 0),
      })),
    }),
  },
]);
