import test from "node:test";
import assert from "node:assert/strict";
import { createAttempts } from "../src/data/dataset.js";
import {
  BREAK_WEEK,
  controlChart,
  focusStory,
  merchantTable,
  merchants,
  monitoringBoard,
  planTotals,
  preventionScenario,
  projects,
  select,
  summarize,
} from "../src/lib/model.js";
import { groups, slides, sources } from "../src/deck/slides.js";

const near = (a, b, margin = 1e-6) => assert.ok(Math.abs(a - b) <= margin);

test("the synthetic attempts are the same on every run", () => {
  assert.deepEqual(createAttempts(), createAttempts());
});

test("every attempt has exactly one result", () => {
  for (const { id } of merchants) {
    const s = summarize(select({ merchant: id }));
    assert.equal(s.approved + s.details + s.balance + s.risk, s.attempts, id);
    near(
      s.approvedValue + s.detailsValue + s.balanceValue + s.riskValue,
      s.value,
      1,
    );
  }
});

test("merchants add up to the total, and shares add up to one", () => {
  const all = summarize();
  const table = merchantTable();
  assert.equal(
    table.reduce((sum, row) => sum + row.attempts, 0),
    all.attempts,
  );
  for (const key of ["attemptShare", "declineShare", "declinedValueShare"])
    near(
      table.reduce((sum, row) => sum + row[key], 0),
      1,
    );
});

test("the overall rate is a ratio of totals, not an average of rates", () => {
  const table = merchantTable();
  const average =
    table.reduce((sum, row) => sum + row.approvalRate, 0) / table.length;
  assert.ok(Math.abs(average - summarize().approvalRate) > 0.001);
});

test("only the planted break raises an alert, and not before it starts", () => {
  for (const { id } of merchants) {
    const { firstAlert } = controlChart(id);
    if (id === "D") assert.equal(firstAlert.week, BREAK_WEEK);
    else assert.equal(firstAlert, null, id);
  }
  assert.ok(
    monitoringBoard(BREAK_WEEK - 1).every((row) => row.status !== "alert"),
  );
});

test("the later level is better than the break but worse than before", () => {
  const { before, during, after } = focusStory();
  assert.ok(during.own.detailsShare > after.own.detailsShare);
  assert.ok(after.own.detailsShare > before.own.detailsShare);
});

test("prevention moves declines and never adds attempts", () => {
  const none = preventionScenario({ coverage: 0 });
  near(none.approvalRate, none.base.approvalRate);
  const some = preventionScenario({
    coverage: 60,
    details: 40,
    balance: 10,
    risk: 0,
  });
  near(some.remaining + some.approvals, some.base.declined);
  assert.equal(some.recovered.risk.approvals, 0);
  assert.throws(() => preventionScenario({ coverage: 120 }));
});

test("the two merchant D projects do not count the same declines twice", () => {
  const list = projects();
  const pool = (id) => list.find((item) => item.id === id).eligible;
  const d = summarize(select({ merchant: "D" }));
  near(pool("route") + pool("refresh"), d.detailsValue, 1);
  near(
    planTotals().contribution,
    list.reduce((sum, item) => sum + item.contribution, 0),
  );
});

test("every slide has text, notes and a known source", () => {
  assert.equal(new Set(slides.map((slide) => slide.slug)).size, slides.length);
  for (const slide of slides) {
    assert.ok(groups.includes(slide.group), slide.slug);
    assert.ok(slide.points.length > 0 && slide.notes, slide.slug);
    for (const id of slide.sources)
      assert.ok(sources[id], `${slide.slug} ${id}`);
  }
});
