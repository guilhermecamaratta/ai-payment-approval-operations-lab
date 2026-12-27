export const example = {
  tool: "get_approval_summary",
  args: { merchant: "B" },
  limited: "simulate_prevention",
  limitedArgs: { coverage: 40, details: 30, balance: 15, merchant: "all" },
  limitedKey: "coverage",
  questions: [
    "What if coverage is 40% and success on card details is 30%?",
    "What if coverage is 80% and success on card details is 30%?",
  ],
  parsed: { coverage: 40, details: 30, balance: 15, merchant: "all" },
  action: "Approve this payment for merchant B",
};
