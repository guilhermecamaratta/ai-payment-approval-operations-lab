# Methodology

All figures are synthetic or calculated from stated assumptions. Money is in illustrative US dollars.

## Data

`src/data/dataset.js` creates credit card attempts for six fictional merchants over 52 weeks. Each merchant has an authored weekly volume, an average purchase and one rate for each decline reason. A fixed seed adds variation. Merchant D has a planted break in week 31 and a planted partial recovery in week 43. No external data is imported.

## Rates

- Every attempt has one result: approved, or declined for one reason.
- Approval by count = approved attempts ÷ all attempts.
- Approval by value = approved money ÷ all money attempted.
- Rates for groups are ratios of totals. They are never averages of merchant rates.

## Weekly signals

- The usual level is the merchant's own rate in weeks 1 to 24.
- The standard error uses the number of attempts in the week, so small weeks have wider limits.
- An alert appears after one week beyond three standard errors, or three weeks in a row beyond two.
- The replay date hides everything that happened later.

A signal opens an investigation. It does not prove a cause.

## Prevention scenario

Recovered attempts = declines for a reason × eligible share × success rate. The number of attempts stays the same. The scenario does not calculate fraud or credit losses, and risk checks stay at zero unless the user changes them.

## Projects

- Merchant D declines are divided in two: the earlier level goes to one project and the increase goes to another, so they can be added.
- Impact index = 40 × approval gain + 40 × contribution + 20 × confidence. The first two are compared with the best project.
- Priority = impact index ÷ effort in sprints.
- Payback = build cost ÷ yearly contribution × 12 months. Running costs are not included.

## How to read the evidence

- **Synthetic observation:** can be recalculated from the generated data.
- **Assumption:** an input chosen for the study.
- **Hypothesis:** a possible explanation that needs a test.
- **Recommendation:** a next step to consider.

None of these describes a real company or a measured commercial result.
