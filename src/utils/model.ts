import verses from "../data/verses.json" with { type: "json" };
import plan from "../data/weekly-plan-2027.json" with { type: "json" };
import calendar from "../data/church-calendar-2027.json" with { type: "json" };
import rights from "../data/copyright.json" with { type: "json" };
export const list = plan.map((p) => verses.find((v) => v.id === p.id)!);
export function dateKey(d = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Ulaanbaatar",
  }).format(d);
}
export function schedule(day: string) {
  const date =
    day < "2027-01-01" ? "2027-01-01" : day > "2027-12-31" ? "2027-12-31" : day;
  return {
    index: Math.max(
      0,
      plan.findLastIndex((p) => p.start <= date),
    ),
    bg: Object.entries(calendar)
      .sort()
      .findLast(([start]) => start <= date.slice(5))![1],
    outside: day !== date,
  };
}
export function publishedText(v: (typeof list)[number]) {
  return rights.publishWeb &&
    rights.publishPng &&
    rights.attribution &&
    v.source &&
    v.verified &&
    v.rightsStatus === "notice_planned" &&
    rights.noticeStatus === "planned"
    ? v.textMn
    : "";
}
export const backgrounds = ["green", "purple", "white", "red"];
export const url = (bg: string) =>
  import.meta.env.BASE_URL + "backgrounds/" + bg + ".png";
export const presets = [
  "#264937",
  "#494351",
  "#803c25",
  "#19405d",
  "#353556",
  "#653964",
  "#204322",
  "#785113",
].map((color, i) => ({
  color,
  serif: i % 2 === 0,
  frame: i % 3,
  decor: Math.floor(i / 3),
  size: 54 + i * 2,
  light: 100 + i * 2,
}));
export function initial(index: number, bg: string) {
  return {
    index,
    bg,
    photo: "",
    churchPhoto: false,
    note: "",
    id: "",
    tall: false,
    ...presets[0],
  };
}
export type Card = ReturnType<typeof initial>;
export type Entry = { card: Card; png: Blob };
export async function album(
  action: "all" | "put" | "delete",
  item?: Entry | string,
): Promise<Entry[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("word-2027", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("cards", { keyPath: "card.id" });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      "cards",
      action === "all" ? "readonly" : "readwrite",
    );
    const store = tx.objectStore("cards");
    tx.onabort = () => reject(tx.error);
    if (action === "put") store.put(item);
    if (action === "delete") store.delete(String(item));
    const query = store.getAll();
    tx.oncomplete = () => resolve(query.result.reverse());
    db.close();
  });
}

export function homeSchedule(day: string, annualIndex: number) {
  const current = schedule(day);
  const annual = day < plan[1].start;
  return { ...current, annual, index: annual ? annualIndex : current.index };
}
