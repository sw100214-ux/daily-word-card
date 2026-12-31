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
import themes from "../src/data/themes.json" with { type: "json" };
import { existsSync } from "node:fs";
test("52 weeks and 12 monthly sermon themes", () => {
  assert.equal(list.length, 52);
  for (const key of ["id", "referenceMn", "referenceKo"])
    assert.equal(new Set(list.map((x) => x[key])).size, 52);
  list.forEach((v, i) => {
    assert.equal(v.week, i + 1);
    assert.ok(v.themeMn && v.themeKo && v.categories.length);
    assert.equal(publishedText(v), v.textMn);
  });
  assert.equal(themes.length, 12);
  themes.forEach((t, i) => {
    assert.equal(t.month, i + 1);
    assert.ok(t.ko && t.mn);
    const key = "2027-" + String(i + 1).padStart(2, "0");
    const weeks = list.filter((v) => v.categories.includes(key));
    assert.equal(weeks.length, [5, 4, 4, 4, 5, 4, 4, 5, 4, 5, 4, 4][i]);
    for (const v of weeks)
      assert.equal(
        new Date(Date.UTC(2027, 0, 3 + (v.week - 1) * 7))
          .toISOString()
          .slice(0, 7),
        key,
      );
  });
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

import { seasonalBands } from "../src/utils/seasonalBands.ts";
test("seasonal art preserves both ends and fills the frame without cropping", () => {
  for (const [w, h] of [
    [895, 1120],
    [1080, 1350],
    [2160, 2700],
  ]) {
    assert.equal(seasonalBands(w, h, 1080, 1350).length, 1);
    const parts = seasonalBands(w, h, 1080, 1920);
    assert.equal(parts.length, 3);
    let sy = 0,
      y = 0;
    for (const [i, part] of parts.entries()) {
      assert.equal(part.sourceY, sy);
      assert.equal(part.y, y);
      if (i !== 1)
        assert.ok(
          Math.abs((part.sourceHeight * 1080) / w - part.height) <= 0.5,
        );
      sy += part.sourceHeight;
      y += part.height;
    }
    assert.equal(sy, h);
    assert.equal(y, 1920);
  }
});
