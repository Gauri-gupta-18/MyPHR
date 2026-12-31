import {
  LayoutDashboard,
  FileText,
  CalendarCheck,
  MessageSquare,
  UserCog,
} from "lucide-react";

export const PATIENT_NAV = [
  { to: "/patient/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/patient/records", label: "Health Records", icon: FileText },
  { to: "/patient/appointments", label: "Appointments & Rx", icon: CalendarCheck },
  { to: "/patient/messages", label: "Messages", icon: MessageSquare },
  { to: "/patient/profile", label: "Update Profile", icon: UserCog },
];
