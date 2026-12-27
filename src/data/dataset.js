// Synthetic payment attempts for six fictional merchants over 52 weeks, from a fixed seed.
// Nothing here is imported, sampled or adapted from a real company or a real payment system.
export const WEEKS = 52;
export const BREAK_WEEK = 31;
export const RELIEF_WEEK = 43;

export const reasons = [
  {
    id: "details",
    name: "Card details",
    text: "Saved or typed details are no longer valid",
  },
  {
    id: "balance",
    name: "Available balance",
    text: "The purchase is above what the customer can use now",
  },
  { id: "risk", name: "Risk checks", text: "The attempt looks unsafe" },
];

// weekly: attempts per week · ticket: average value · details, balance, risk: decline rates
export const merchants = [
  {
    id: "A",
    name: "Grocery delivery",
    mode: "Online, saved card",
    online: 1,
    weekly: 2900,
    ticket: 46,
    details: 0.031,
    balance: 0.056,
    risk: 0.012,
  },
  {
    id: "B",
    name: "Home electronics",
    mode: "Online, one purchase",
    online: 1,
    weekly: 540,
    ticket: 228,
    details: 0.026,
    balance: 0.162,
    risk: 0.034,
  },
  {
    id: "C",
    name: "Fashion stores",
    mode: "Mostly in person",
    online: 0.35,
    weekly: 1700,
    ticket: 68,
    details: 0.017,
    balance: 0.071,
    risk: 0.011,
  },
  {
    id: "D",
    name: "Utility bills",
    mode: "Online, automatic charge",
    online: 1,
    weekly: 3300,
    ticket: 41,
    details: 0.082,
    balance: 0.049,
    risk: 0.006,
  },
  {
    id: "E",
    name: "City mobility",
    mode: "Online, saved card",
    online: 1,
    weekly: 2100,
    ticket: 14,
    details: 0.034,
    balance: 0.043,
    risk: 0.016,
  },
  {
    id: "F",
    name: "Health and pharmacy",
    mode: "In person and online",
    online: 0.5,
    weekly: 900,
    ticket: 37,
    details: 0.021,
    balance: 0.052,
    risk: 0.009,
  },
];

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t = Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}

function detailsRate(merchant, week) {
  if (merchant.id !== "D" || week < BREAK_WEEK) return merchant.details;
  return week < RELIEF_WEEK ? 0.187 : 0.131;
}

export function createAttempts() {
  const random = seeded(90417);
  // Sum of uniforms: a small, bounded, repeatable approximation of sampling noise.
  const noise = () => (random() + random() + random() - 1.5) / 0.5;
  const draw = (n, p) =>
    Math.max(0, Math.round(n * p + noise() * Math.sqrt(n * p * (1 - p))));
  const rows = [];
  for (let week = 1; week <= WEEKS; week++)
    for (const merchant of merchants) {
      const season = 1 + 0.05 * Math.sin((week / WEEKS) * 2 * Math.PI);
      const attempts = Math.round(
        merchant.weekly * season * (0.97 + random() * 0.06),
      );
      const details = draw(attempts, detailsRate(merchant, week));
      const balance = draw(attempts, merchant.balance);
      const risk = draw(attempts, merchant.risk);
      const approved = attempts - details - balance - risk;
      // Declines for balance happen on larger purchases than approvals.
      const value = {
        details: Math.round(details * merchant.ticket),
        balance: Math.round(balance * merchant.ticket * 1.32),
        risk: Math.round(risk * merchant.ticket * 1.45),
        approved: Math.round(approved * merchant.ticket * 0.98),
      };
      rows.push({
        id: `${merchant.id}-${String(week).padStart(2, "0")}`,
        merchant: merchant.id,
        week,
        attempts,
        approved,
        details,
        balance,
        risk,
        value,
      });
    }
  return rows;
}

export const attempts = createAttempts();
