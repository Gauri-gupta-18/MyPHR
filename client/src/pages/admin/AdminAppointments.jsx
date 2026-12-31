import React, { useEffect, useState } from "react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { ADMIN_NAV } from "./adminNav";

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/appointments")
      .then((res) => setAppointments(res.data.appointments || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      title="System Appointments"
      subtitle="Overview of all patient consultations and prescription renewal requests"
    >
      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Date / Slot</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{a.patientName}</p>
                      <p className="font-mono text-xs text-primary-700">{a.patientHealthID}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{a.doctorName}</p>
                      <p className="text-xs text-slate-500">{a.doctorSpecialty}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(a.date)} • {a.timeSlot}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={a.type} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={a.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                      {a.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
