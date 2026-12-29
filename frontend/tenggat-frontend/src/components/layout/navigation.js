import { CalendarDays, Flag, House, SquareCheck, Wallet } from "lucide-react";

export const NAV = [
  { path: "/", label: "Beranda", icon: House },
  { path: "/event", label: "Event", icon: Flag },
  { path: "/tugas", label: "Tugas", icon: SquareCheck },
  { path: "/kalender", label: "Kalender", icon: CalendarDays },
  { path: "/keuangan", label: "Keuangan", icon: Wallet },
];

export const isCurrent = (pathname, path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
