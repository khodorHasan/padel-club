export const CLUB = {
  name: "B.Padel",
  location: "Batroun, next to Sushi Cravings",
  phone: "81 71 11 15",
  opensHour: 10,
  closesHour: 22,
  depositPercent: 50,
  currency: "$",
};

// Two courts only, per the club's current setup.
export const COURTS = [
  { code: "C1", name: "Centre Court" },
  { code: "C2", name: "Grand Ace" },
];

export const DURATIONS = [
  { minutes: 60, label: "1 hour", price: 32 },
  { minutes: 90, label: "1h 30m", price: 44 },
  { minutes: 120, label: "2 hours", price: 56 },
] as const;

export type Duration = (typeof DURATIONS)[number]["minutes"];

// Coach sessions are priced per session and booked for one hour.
export const COACHING = [
  { label: "Individual training (1-1)", price: 40, unit: "per session" },
  { label: "Semi-private training (2-1)", price: 20, unit: "per person" },
];

export const SHOP = [
  { label: "Siux balls, pack of 3", price: 12 },
  { label: "Overfour balls, pack of 3", price: 8 },
  { label: "Oxdog racket", price: 0, free: true },
];

export const MAPS_URL = "https://maps.app.goo.gl/Z9kQQwFWCLRQWVD4A";

export type HistoryBooking = {
  court: string;
  date: string;
  time: string;
  status: "Confirmed" | "Completed";
};

// Sample history until Supabase is connected.
export const BOOKING_HISTORY: HistoryBooking[] = [
  {
    court: "Centre Court · C1",
    date: "Sat 21 Dec",
    time: "14:00 – 15:00",
    status: "Confirmed",
  },
  {
    court: "Grand Ace · C2",
    date: "Mon 23 Dec",
    time: "18:30 – 20:00",
    status: "Confirmed",
  },
  {
    court: "Rally Court · C3",
    date: "Fri 18 Dec",
    time: "11:00 – 12:00",
    status: "Completed",
  },
];