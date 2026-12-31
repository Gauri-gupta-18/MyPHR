import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarCheck,
  BarChart3,
} from "lucide-react";

export const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/patients", label: "Manage Patients", icon: Users },
  { to: "/admin/doctors", label: "Manage Doctors", icon: Stethoscope },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarCheck },
  { to: "/admin/reports", label: "Reports & Audit Logs", icon: BarChart3 },
];
