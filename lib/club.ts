export const CLUB = {
  name: "B.Padel",
  location: "Batroun, next to Sushi Cravings",
  phone: "81 71 11 15",
  opensHour: 10,
  closesHour: 22,
  depositPercent: 50,
  currency: "$",
};

export const COURTS = [
  { code: "C1", name: "Centre Court" },
  { code: "C2", name: "Grand Ace" },
  { code: "C3", name: "Rally Court" },
];

export const DURATIONS = [
  { minutes: 60, label: "1 hour", price: 32 },
  { minutes: 90, label: "1h 30m", price: 44 },
  { minutes: 120, label: "2 hours", price: 56 },
] as const;

export type Duration = (typeof DURATIONS)[number]["minutes"];

export const COACHING = [
  { label: "Individual training (1-1)", price: 40, unit: "per session" },
  { label: "Semi-private training (2-1)", price: 20, unit: "each" },
];

export const SHOP = [
  { label: "Siux balls, pack of 3", price: 12 },
  { label: "Overfour balls, pack of 3", price: 8 },
  { label: "Oxdog racket", price: 0, free: true },
];