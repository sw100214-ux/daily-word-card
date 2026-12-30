import assert from "node:assert/strict";
import test from "node:test";
import {
  dateKey,
  schedule,
  homeSchedule,
  list,
  backgrounds,
  publishedText,
} from "../src/utils/model.ts";
import moods from "../src/data/themes.json" with { type: "json" };
import { existsSync } from "node:fs";
test("52 weeks and six categories", () => {
  assert.equal(list.length, 52);
  for (const key of ["id", "referenceMn", "referenceKo"])
    assert.equal(new Set(list.map((x) => x[key])).size, 52);
  list.forEach((v, i) => {
    assert.equal(v.week, i + 1);
    assert.ok(v.themeMn && v.themeKo && v.categories.length);
    assert.equal(publishedText(v), v.textMn);
  });
  for (const m of moods) assert.ok(list.some((v) => v.categories.includes(m)));
  for (const bg of backgrounds)
    assert.ok(existsSync("public/backgrounds/" + bg + ".png"));
});
test("Ulaanbaatar and all 365 days", () => {
  assert.equal(dateKey(new Date("2027-01-09T16:00:00Z")), "2027-01-10");
  for (let i = 1; i <= 365; i++) {
    const d = new Date(Date.UTC(2027, 0, i)).toISOString().slice(0, 10);
    assert.equal(schedule(d).index, Math.max(0, Math.floor((i - 3) / 7)));
  }
  assert.equal(schedule("2026-12-31").index, 0);
  assert.equal(schedule("2028-01-01").index, 51);
  for (const [d, color] of Object.entries({
    "01-06": "white",
    "02-10": "purple",
    "03-21": "red",
    "03-28": "white",
    "05-16": "red",
    "05-23": "white",
    "06-01": "green",
    "11-28": "purple",
    "12-25": "white",
  }))
    assert.equal(schedule("2027-" + d).bg, color);
});
test("annual word until second Sunday in Ulaanbaatar, unchanged calendar", () => {
  for (let i = 0; i < 52; i++) {
    for (const d of ["2027-01-01", "2027-01-03", "2027-01-09"]) {
      assert.equal(homeSchedule(d, i).index, i);
      assert.equal(homeSchedule(d, i).bg, schedule(d).bg);
    }
    for (let d = 10; d <= 365; d++) {
      const day = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
      const home = homeSchedule(day, i);
      assert.equal(home.index, Math.floor((d - 3) / 7));
      assert.equal(home.annual, false);
    }
  }
  assert.equal(
    homeSchedule(dateKey(new Date("2027-01-09T15:59:59Z")), 44).index,
    44,
  );
  assert.equal(
    homeSchedule(dateKey(new Date("2027-01-09T16:00:00Z")), 44).index,
    1,
  );
});
