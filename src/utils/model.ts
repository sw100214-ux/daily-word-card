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
export function initial(index: number, bg: string) {
  return {
    index,
    bg,
    photo: "",
    churchPhoto: false,
    note: "",
    tall: false,
    color: "#264937",
    serif: true,
    frame: 0,
    decor: 0,
    custom: "",
    size: 54,
    transparency: 0,
  };
}
export type Card = ReturnType<typeof initial>;
export function homeSchedule(day: string, annualIndex: number) {
  const current = schedule(day);
  const annual = day < plan[1].start;
  return { ...current, annual, index: annual ? annualIndex : current.index };
}
