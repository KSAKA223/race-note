// 残り日数の計算だけを行うファイルです。画面や保存の処理は入れません。
// 日付はすべて "2027-01-31" のような文字(YYYY-MM-DD)で受け渡します。

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const URGENT_DAYS = 7; // 残りがこの日数以内なら目立たせる

// Date を、使っている端末の日付で "YYYY-MM-DD" にする
export function toDateString(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 締切までの日数を返す(当日は 0、過ぎていればマイナス)
// 両方を世界標準時の0時にそろえて引き算し、時刻や時差によるズレを防ぐ
export function daysUntil(deadline, today) {
  return Math.round((Date.parse(deadline) - Date.parse(today)) / MS_PER_DAY);
}

// 日数を画面に出す文にする
export function formatDaysLeft(days) {
  if (days === 0) return "今日が締切";
  if (days < 0) return `締切から${-days}日経過`;
  return `あと${days}日`;
}

// 赤く目立たせる大会かどうかを返す
// 未申込で、締切が今日から URGENT_DAYS 日以内のときだけ true
export function isUrgent(race, today) {
  const days = daysUntil(race.deadline, today);
  return !race.applied && days >= 0 && days <= URGENT_DAYS;
}

// 締切が近い順に並べた新しい配列を返す
// 過ぎた大会は後ろにまとめ、その中では最近過ぎたものを先にする
export function sortByDeadline(races, today) {
  return [...races].sort((a, b) => {
    const daysA = daysUntil(a.deadline, today);
    const daysB = daysUntil(b.deadline, today);
    const isPastA = daysA < 0;
    const isPastB = daysB < 0;
    if (isPastA !== isPastB) return isPastA ? 1 : -1;
    return isPastA ? daysB - daysA : daysA - daysB;
  });
}
