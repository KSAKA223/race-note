import test from "node:test";
import assert from "node:assert/strict";
import {
  toDateString,
  daysUntil,
  formatDaysLeft,
  isUrgent,
  sortByDeadline,
} from "../site/deadline.js";

test("端末の日付を YYYY-MM-DD にする", () => {
  assert.equal(toDateString(new Date(2027, 0, 5, 0, 0)), "2027-01-05");
  assert.equal(toDateString(new Date(2027, 0, 5, 23, 59)), "2027-01-05");
});

test("当日・翌日・過去の日数", () => {
  assert.equal(daysUntil("2027-01-10", "2027-01-10"), 0);
  assert.equal(daysUntil("2027-01-11", "2027-01-10"), 1);
  assert.equal(daysUntil("2027-01-07", "2027-01-10"), -3);
});

test("月またぎ・年またぎ・うるう年", () => {
  assert.equal(daysUntil("2027-02-01", "2027-01-31"), 1);
  assert.equal(daysUntil("2028-01-01", "2027-12-31"), 1);
  assert.equal(daysUntil("2028-03-01", "2028-02-28"), 2);
  assert.equal(daysUntil("2027-03-01", "2027-02-28"), 1);
});

test("日数を表示用の文にする", () => {
  assert.equal(formatDaysLeft(10), "あと10日");
  assert.equal(formatDaysLeft(0), "今日が締切");
  assert.equal(formatDaysLeft(-3), "締切から3日経過");
});

test("未申込で締切まで7日以内の大会だけを目立たせる", () => {
  const today = "2027-01-10";
  const check = (deadline, applied) => isUrgent({ deadline, applied }, today);

  assert.equal(check("2027-01-10", false), true, "当日");
  assert.equal(check("2027-01-17", false), true, "残り7日");
  assert.equal(check("2027-01-18", false), false, "残り8日");
  assert.equal(check("2027-01-09", false), false, "締切を過ぎた");
  assert.equal(check("2027-01-12", true), false, "申込済み");
});

test("締切が近い順に並べ、過ぎた大会は後ろにまとめる", () => {
  const races = [
    { id: "past-old", deadline: "2027-01-01" },
    { id: "far", deadline: "2027-02-10" },
    { id: "past-recent", deadline: "2027-01-09" },
    { id: "today", deadline: "2027-01-10" },
    { id: "near", deadline: "2027-01-12" },
  ];
  const before = structuredClone(races);
  const ids = sortByDeadline(races, "2027-01-10").map((race) => race.id);

  assert.deepEqual(ids, ["today", "near", "far", "past-recent", "past-old"]);
  assert.deepEqual(races, before, "元の配列は変わらない");
});
