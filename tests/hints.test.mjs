import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as hints from "../src/deck/hints.js";
import {
  byPeriod,
  controlChart,
  focusStory,
  merchantTable,
  percent,
  projects,
  reasons,
} from "../src/lib/model.js";

const cards = [];
const isCard = (value) =>
  value && typeof value === "object" && typeof value.title === "string";
const collect = (value) => {
  if (isCard(value)) cards.push(value);
  else if (value && typeof value === "object")
    Object.values(value).forEach(collect);
};
Object.values(hints).forEach(collect);
const story = focusStory();
for (const row of merchantTable())
  cards.push(
    hints.merchantHint(row),
    hints.leverRowHint(row),
    hints.shareHint(row, "declined"),
    hints.shareHint(row, "declinedValue"),
  );
reasons.forEach((reason) => cards.push(hints.reasonHint(reason)));
byPeriod("D").forEach((row) => cards.push(hints.phaseBarHint(row)));
for (const phase of [story.before, story.during, story.after])
  for (const who of ["own", "peers", "all"])
    cards.push(hints.phaseHint("Weeks", phase, who));
const chart = controlChart("D");
chart.weeks.forEach((week) => cards.push(hints.weekHint(week, chart)));
projects().forEach((project) => {
  cards.push(hints.projectHint(project), hints.economicsHint(project));
  for (const stage of [0, 1, 2])
    if (stage !== 1 || project.term === "short")
      cards.push(hints.roadHint(project, stage));
});

test("every detail card has a title, a content and a known color", () => {
  assert.ok(cards.length >= 180, `${cards.length} cards`);
  for (const card of cards) {
    assert.ok(card.title.length > 2);
    assert.match(card.tone, /^[a-z]+$/, card.title);
    assert.ok(
      ["text", "stats", "rows", "list", "bars", "formula"].some(
        (key) => card[key],
      ),
      card.title,
    );
  }
});

test("detail cards never show a broken number", () => {
  for (const card of cards)
    assert.doesNotMatch(
      JSON.stringify(card),
      /undefined|NaN|null|Infinity|\[object/,
      card.title,
    );
});

test("bars inside a card stay between zero and one", () => {
  for (const card of cards)
    for (const item of card.bars?.items ?? [])
      assert.ok(
        item.share >= 0 && item.share <= 1,
        `${card.title}, ${item.name}`,
      );
});

test("the reasons inside a merchant card add up to all its declines", () => {
  for (const row of merchantTable())
    for (const key of ["declined", "declinedValue"]) {
      const card = hints.shareHint(row, key);
      const total = card.bars.items.reduce((sum, item) => sum + item.share, 0);
      assert.ok(Math.abs(total - 1) < 1e-9, row.id);
      assert.equal(
        card.lead.value,
        percent(Math.max(...card.bars.items.map((item) => item.share))),
      );
    }
});

test("the study says what kind of company it is about", async () => {
  const about = JSON.parse(
    await readFile(new URL("../src/about.json", import.meta.url), "utf8"),
  );
  const readme = await readFile(
    new URL("../README.md", import.meta.url),
    "utf8",
  );
  assert.ok(about.people.length >= 3 && about.terms.length >= 3);
  assert.match(about.company, /^A fictional /);
  assert.ok(readme.slice(0, 400).includes(about.segment));
});
