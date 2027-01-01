// 見本データを作るファイルです。大会はすべて架空のものです。
// 日付を「今日から○日後」で作るので、いつ使っても古くなりません。

import { toDateString } from "./deadline.js";

const SAMPLES = [
  { name: "みかづき湖ハーフマラソン(見本)", deadlineIn: 24, raceIn: 95, applied: false },
  { name: "ひつじ雲高原マラソン(見本)", deadlineIn: 5, raceIn: 68, applied: false },
  { name: "こはく海岸10kmラン(見本)", deadlineIn: 12, raceIn: 54, applied: true },
];

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function createSampleRaces(now) {
  return SAMPLES.map((sample) => ({
    id: crypto.randomUUID(),
    name: sample.name,
    raceDate: toDateString(addDays(now, sample.raceIn)),
    deadline: toDateString(addDays(now, sample.deadlineIn)),
    applied: sample.applied,
  }));
}
