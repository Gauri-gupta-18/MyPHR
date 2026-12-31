import {
  LayoutDashboard,
  Users,
  ClipboardPlus,
  CalendarCheck,
  MessageSquare,
} from "lucide-react";

export const DOCTOR_NAV = [
  { to: "/doctor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctor/patients", label: "Patients", icon: Users },
  { to: "/doctor/prescriptions/new", label: "New Prescription", icon: ClipboardPlus },
  { to: "/doctor/appointments", label: "Schedule & Requests", icon: CalendarCheck },
  { to: "/doctor/messages", label: "Messages", icon: MessageSquare },
];
