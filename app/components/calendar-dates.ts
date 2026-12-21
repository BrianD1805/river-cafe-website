const format = (date: Date) => date.toISOString().slice(0, 10);
const parse = (value: string) => new Date(value + "T00:00:00Z");

export function addDays(date: string, days: number) {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + days);
  return format(d);
}
export function monthStart(date: string) { return date.slice(0, 7) + "-01"; }
export function addMonths(date: string, months: number) {
  const d = parse(monthStart(date));
  d.setUTCMonth(d.getUTCMonth() + months);
  return format(d);
}
export function weekday(date: string) { return parse(date).getUTCDay(); }
export function eligibleDate(date: string, minimum: string, weekdays: readonly number[]) {
  return date >= minimum && weekdays.includes(weekday(date));
}
export function nextEligible(date: string, direction: 1 | -1, minimum: string, weekdays: readonly number[]) {
  let candidate = direction === 1 && date < minimum ? minimum : date;
  for (let attempts = 0; attempts < 8; attempts++) {
    if (candidate < minimum) return null;
    if (eligibleDate(candidate, minimum, weekdays)) return candidate;
    candidate = addDays(candidate, direction);
  }
  return null;
}
export function monthDays(month: string) {
  const first = monthStart(month);
  const monday = addDays(first, -((weekday(first) + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, inMonth: monthStart(date) === first };
  });
}
export function dateLabel(date: string, full = false) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    ...(full ? { weekday: "long" as const, day: "numeric" as const, month: "long" as const, year: "numeric" as const } : { day: "numeric" as const, month: "short" as const, year: "numeric" as const }),
  }).format(parse(date));
}
export function monthLabel(month: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }).format(parse(monthStart(month)));
}
