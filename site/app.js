// 画面の動きを担当するファイルです。
// 計算は deadline.js、保存は storage.js、見本は sample.js に任せます。

import { toDateString, daysUntil, formatDaysLeft, sortByDeadline } from "./deadline.js";
import { loadRaces, saveRaces, STORAGE_KEY } from "./storage.js";
import { createSampleRaces } from "./sample.js";

const URGENT_DAYS = 7; // 残りがこの日数以内なら目立たせる

const form = document.querySelector("#race-form");
const formError = document.querySelector("#form-error");
const saveError = document.querySelector("#save-error");
const list = document.querySelector("#race-list");
const listTitle = document.querySelector("#list-title");
const empty = document.querySelector("#empty");
const template = document.querySelector("#race-template");
const deleteDialog = document.querySelector("#delete-dialog");
const deleteMessage = document.querySelector("#delete-message");

let races = loadRaces();
let deletingId = null;

// "2027-01-05" を "2027年1月5日" にする
function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

// 大会1件分の表示を作る
function createRaceItem(race, today) {
  const item = template.content.firstElementChild.cloneNode(true);
  const days = daysUntil(race.deadline, today);
  const isPast = days < 0;

  item.dataset.id = race.id;
  item.classList.toggle("is-applied", race.applied);
  item.classList.toggle("is-past", isPast);
  item.classList.toggle("is-urgent", !race.applied && !isPast && days <= URGENT_DAYS);

  // textContent を使うと、入力された文字がHTMLとして実行されない
  item.querySelector(".days").textContent = formatDaysLeft(days);
  item.querySelector(".race-name").textContent = race.name;
  item.querySelector(".race-deadline").textContent = formatDate(race.deadline);
  item.querySelector(".race-date").textContent = formatDate(race.raceDate);

  const checkbox = item.querySelector(".applied");
  checkbox.checked = race.applied;
  checkbox.setAttribute("aria-label", `${race.name}を申込済みにする`);
  item.querySelector(".delete").setAttribute("aria-label", `${race.name}を削除`);
  return item;
}

// 一覧を作り直す
function render() {
  const today = toDateString(new Date());
  const items = sortByDeadline(races, today).map((race) => createRaceItem(race, today));
  list.replaceChildren(...items);
  empty.hidden = races.length > 0;
}

// 大会の一覧を入れ替え、保存して、画面を更新する
function updateRaces(nextRaces) {
  races = nextRaces;
  saveError.textContent = saveRaces(races)
    ? ""
    : "ブラウザに保存できませんでした。ページを閉じると、今の変更は失われます。";
  render();
}

// 入力に問題があれば { field, message } を返し、なければ null を返す
function findInputError({ name, raceDate, deadline }) {
  if (!name) return { field: "name", message: "大会名を入力してください。" };
  if (!raceDate) return { field: "raceDate", message: "開催日を正しく入力してください。" };
  if (!deadline) return { field: "deadline", message: "申込締切を正しく入力してください。" };
  if (deadline > raceDate) {
    return { field: "deadline", message: "申込締切は、開催日と同じ日か、それより前にしてください。" };
  }
  return null;
}

// 登録
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = {
    name: form.elements.name.value.trim(),
    raceDate: form.elements.raceDate.value,
    deadline: form.elements.deadline.value,
  };
  const error = findInputError(input);

  for (const field of ["name", "raceDate", "deadline"]) {
    form.elements[field].setAttribute("aria-invalid", String(error?.field === field));
  }
  formError.textContent = error?.message ?? "";
  if (error) {
    form.elements[error.field].focus();
    return;
  }

  updateRaces([...races, { id: crypto.randomUUID(), ...input, applied: false }]);
  form.reset();
  form.elements.name.focus();
});

// 申込済みのチェック
list.addEventListener("change", (event) => {
  if (!event.target.matches(".applied")) return;
  const { id } = event.target.closest(".race").dataset;
  const applied = event.target.checked;
  updateRaces(races.map((race) => (race.id === id ? { ...race, applied } : race)));
  // 一覧を作り直したので、キーボード操作の位置を元のチェック欄に戻す
  list.querySelector(`[data-id="${CSS.escape(id)}"] .applied`)?.focus();
});

// 削除ボタン:まず確認を出す
list.addEventListener("click", (event) => {
  if (!event.target.matches(".delete")) return;
  deletingId = event.target.closest(".race").dataset.id;
  const race = races.find(({ id }) => id === deletingId);
  deleteMessage.textContent = `「${race.name}」を削除しますか?元には戻せません。`;
  deleteDialog.returnValue = "";
  deleteDialog.showModal();
});

// 確認で「削除する」が選ばれたときだけ消す
deleteDialog.addEventListener("close", () => {
  if (deleteDialog.returnValue === "delete") {
    updateRaces(races.filter((race) => race.id !== deletingId));
    listTitle.focus();
  }
  deletingId = null;
});

document.querySelector("#add-samples").addEventListener("click", () => {
  updateRaces(createSampleRaces(new Date()));
  listTitle.focus();
});

// 別のタブで変更されたら、こちらの一覧にも反映する
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  races = loadRaces();
  render();
});

// 日付が変わった後に画面へ戻ってきたとき、残り日数を計算し直す
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});

render();
