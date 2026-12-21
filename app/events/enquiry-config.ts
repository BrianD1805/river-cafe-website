export const enquiryConfig = {
  catering: {
    title: "Catering private function",
    formName: "event-catering",
    formTitle: "Catering enquiry",
    image: "/images/events/events-catering.webp",
    summary: "Plan your next seated private function at The River Café.",
    capacity: "25–150 guests seated",
    minGuests: 25,
    maxGuests: 150,
  },
  cocktail: {
    title: "Private cocktail function",
    formName: "event-cocktail",
    formTitle: "Cocktail enquiry",
    image: "/images/events/events-cocktail.webp",
    summary: "Host a standing cocktail party at The River Café.",
    capacity: "Up to 450 guests standing",
    minGuests: 1,
    maxGuests: 450,
  },
  aLaCarte: {
    title: "À la carte private function",
    formName: "event-a-la-carte",
    formTitle: "À la carte enquiry",
    image: "/images/events/events-a-la-carte.webp",
    summary: "Plan your à la carte seated private function at The River Café.",
    capacity: "Up to 80 guests seated",
    minGuests: 1,
    maxGuests: 80,
  },
} as const;

export type EventEnquiryConfig = (typeof enquiryConfig)[keyof typeof enquiryConfig];

export const eventTypes = ["Corporate", "Diplomatic", "Product Launch", "Private Party", "Other"] as const;

export const startTimes = [
  { label: "6:30 pm", minutes: 1110 },
  { label: "7:00 pm", minutes: 1140 },
  { label: "7:30 pm", minutes: 1170 },
  { label: "8:00 pm", minutes: 1200 },
  { label: "8:30 pm", minutes: 1230 },
  { label: "9:00 pm", minutes: 1260 },
] as const;

export const finishTimes = [
  { label: "9:00 pm", minutes: 1260 },
  { label: "10:00 pm", minutes: 1320 },
  { label: "11:00 pm", minutes: 1380 },
  { label: "12:00 am (next day)", minutes: 1440 },
  { label: "1:00 am (next day)", minutes: 1500 },
] as const;

// Date-only comparison in the restaurant's timezone, not the visitor's.
export function nairobiToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function validateEventEnquiry(
  payload: URLSearchParams, config: EventEnquiryConfig, today = nairobiToday()
): { field: string; message: string } | null {
  if (!payload.get("name")?.trim()) return { field: "name", message: "Please enter your name." };

  if (!eventTypes.some(type => type === payload.get("event-type"))) {
    return { field: "event-type", message: "Please choose the type of event." };
  }

  const rawGuests = payload.get("guest-count") ?? "";
  const guests = Number(rawGuests);
  if (!/^\d+$/.test(rawGuests) || !Number.isSafeInteger(guests) || guests < config.minGuests || guests > config.maxGuests) {
    return { field: "guest-count", message: `Please enter a whole number between ${config.minGuests} and ${config.maxGuests}.` };
  }

  const date = payload.get("event-date") ?? "";
  const parsed = new Date(date + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return { field: "event-date", message: "Please choose a valid event date." };
  }
  if (date < today) return { field: "event-date", message: "Please choose today or a future date." };
  if (parsed.getUTCDay() === 0 || parsed.getUTCDay() === 6) {
    return { field: "event-date", message: "Private functions can only be held Monday to Friday. Please choose a weekday." };
  }

  const start = startTimes.find(time => time.label === payload.get("start-time"));
  const finish = finishTimes.find(time => time.label === payload.get("finish-time"));
  if (!start) return { field: "start-time", message: "Please choose a starting time." };
  if (!finish || finish.minutes <= start.minutes) {
    return { field: "finish-time", message: "Please choose a finishing time after the starting time." };
  }
  return null;
}
