export type BookingStatus = "confirmed" | "pending" | "cancelled";
export type BookingType = "Court" | "Private" | "Coach";
export type Booking = {
  id: string;
  player: string;
  phone: string;
  court: string;
  date: string;
  time: string;
  type: BookingType;
  amount: number;
  status: BookingStatus;
};

export type Court = {
  name: string;
  code: string;
  utilization: number;
  status: "Open" | "In use" | "Maintenance";
  nextSlot: string;
};

export const BOOKINGS: Booking[] = [
  {
    id: "TCB-10245",
    player: "Karim Haddad",
    phone: "+961 70 123 456",
    court: "Centre Court · C1",
    date: "Today",
    time: "17:00 – 18:00",
    type: "Court",
    amount: 299,
    status: "confirmed",
  },
  {
    id: "TCB-10246",
    player: "Lara Nassar",
    phone: "+961 3 555 210",
    court: "Grand Ace · C2",
    date: "Today",
    time: "18:30 – 20:00",
    type: "Court",
    amount: 448.5,
    status: "confirmed",
  },
  {
    id: "TCB-10247",
    player: "Joe Khoury",
    phone: "+961 71 889 024",
    court: "Rally Court · C3",
    date: "Today",
    time: "19:00 – 20:00",
    type: "Private",
    amount: 350,
    status: "pending",
  },
  {
    id: "TCB-10248",
    player: "Maya Saab",
    phone: "+961 76 401 778",
    court: "Centre Court · C1",
    date: "Tomorrow",
    time: "10:00 – 11:30",
    type: "Court",
    amount: 448.5,
    status: "confirmed",
  },
  {
    id: "TCB-10249",
    player: "Rami Fares",
    phone: "+961 03 912 345",
    court: "Grand Ace · C2",
    date: "Tomorrow",
    time: "20:00 – 21:00",
    type: "Court",
    amount: 299,
    status: "pending",
  },
  {
    id: "TCB-10250",
    player: "Nour Emad",
    phone: "+961 70 556 611",
    court: "Rally Court · C3",
    date: "Tomorrow",
    time: "11:00 – 12:00",
    type: "Private",
    amount: 350,
    status: "cancelled",
  },
  {
    id: "TCB-10251",
    player: "Elie Mansour",
    phone: "+961 71 220 033",
    court: "Centre Court · C1",
    date: "Thu, 3 Dec",
    time: "21:00 – 22:00",
    type: "Court",
    amount: 299,
    status: "confirmed",
  },
];

export const COURTS: Court[] = [
  {
    name: "Centre Court",
    code: "C1",
    utilization: 82,
    status: "In use",
    nextSlot: "18:00",
  },
  {
    name: "Grand Ace",
    code: "C2",
    utilization: 64,
    status: "Open",
    nextSlot: "16:30",
  },
  {
    name: "Rally Court",
    code: "C3",
    utilization: 38,
    status: "Maintenance",
    nextSlot: "Tomorrow 10:00",
  },
];

export const REVENUE_WEEK = [
  { day: "Mon", value: 1820 },
  { day: "Tue", value: 2140 },
  { day: "Wed", value: 1690 },
  { day: "Thu", value: 2480 },
  { day: "Fri", value: 3120 },
  { day: "Sat", value: 3650 },
  { day: "Sun", value: 2910 },
];
