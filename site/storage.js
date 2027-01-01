// localStorage(ブラウザ内の保存場所)への保存と読み込みを行うファイルです。

export const STORAGE_KEY = "race-note.races";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRace(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    DATE_PATTERN.test(value.raceDate) &&
    DATE_PATTERN.test(value.deadline) &&
    // 申込開始日は任意。この項目がない古いデータも読み込めるようにする
    (!value.entryStart || DATE_PATTERN.test(value.entryStart)) &&
    typeof value.applied === "boolean"
  );
}

// 保存済みの大会を読み込む。データがない、または壊れているときは空の一覧を返す
export function loadRaces() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data.filter(isRace) : [];
  } catch {
    return [];
  }
}

// 大会を保存する。成功したら true、失敗したら false を返す
export function saveRaces(races) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(races));
    return true;
  } catch {
    return false;
  }
}
