import React from "react";

const STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  consultation: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  prescription_request: "bg-teal-50 text-teal-700 ring-teal-200",
  follow_up: "bg-violet-50 text-violet-700 ring-violet-200",
  patient: "bg-primary-50 text-primary-700 ring-primary-200",
  doctor: "bg-sky-50 text-sky-700 ring-sky-200",
  admin: "bg-navy-100 text-navy-800 ring-slate-300",
  blood: "bg-rose-50 text-rose-700 ring-rose-200",
};

const LABELS = {
  prescription_request: "Rx Request",
  follow_up: "Follow-up",
};

export default function StatusBadge({ value, variant, className = "" }) {
  const key = variant || String(value || "").toLowerCase();
  const label = LABELS[key] || String(value || "—").replace(/_/g, " ");
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${
        STYLES[key] || "bg-slate-100 text-slate-700 ring-slate-200"
      } ${className}`}
    >
      {label}
    </span>
  );
}
