import test from "node:test";
import assert from "node:assert/strict";
import { loadRaces, saveRaces, STORAGE_KEY } from "../site/storage.js";

// Node.jsにはブラウザの保存場所がないので、テスト用の代わりを用意する
function useFakeStorage() {
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    },
  });
}

const race = {
  id: "1",
  name: "テスト大会",
  raceDate: "2027-03-01",
  deadline: "2027-01-31",
  applied: false,
};

test("申込開始日を保存して読み込める", () => {
  useFakeStorage();
  const races = [
    { ...race, entryStart: "2027-01-05" },
    { ...race, id: "2", entryStart: "" },
  ];
  assert.equal(saveRaces(races), true);
  assert.deepEqual(loadRaces(), races);
});

test("申込開始日がない古いデータも読み込める", () => {
  useFakeStorage();
  saveRaces([race]);
  assert.deepEqual(loadRaces(), [race]);
});

test("壊れたデータは読み込まない", () => {
  useFakeStorage();
  saveRaces([race, { ...race, id: "2", entryStart: "あした" }]);
  assert.deepEqual(loadRaces(), [race]);

  localStorage.setItem(STORAGE_KEY, "{broken");
  assert.deepEqual(loadRaces(), []);
});
