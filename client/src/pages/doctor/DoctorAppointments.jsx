import React, { useEffect, useState, useCallback } from "react";
import { CheckCircle2, ClipboardPlus, XCircle, CalendarCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useToast } from "../../context/ToastContext";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorAppointments() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const { data } = await api.get("/doctor/appointments");
      setAppointments(data.appointments || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/doctor/appointments/${id}`, { status });
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Schedule & Prescription Requests"
      subtitle="Approve, complete, or manage incoming patient consultations and refill requests"
    >
      {loading ? (
        <LoadingSpinner label="Loading schedule..." />
      ) : appointments.length === 0 ? (
        <div className="card p-10 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-800">No appointments scheduled</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a._id} className="card flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/doctor/patients/${a.patientId}`}
                    className="text-base font-bold text-slate-900 hover:text-primary-700"
                  >
                    {a.patientName}
                  </Link>
                  <span className="font-mono text-xs font-semibold text-primary-700">
                    {a.patientHealthID}
                  </span>
                  <StatusBadge value={a.type} />
                  <StatusBadge value={a.status} />
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {formatDate(a.date)} at {a.timeSlot}
                </p>
                <p className="mt-1.5 text-sm text-slate-700">{a.reason}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {a.status === "pending" && (
                  <button
                    onClick={() => updateStatus(a._id, "confirmed")}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm
                  </button>
                )}
                {["pending", "confirmed"].includes(a.status) && (
                  <>
                    <Link
                      to={`/doctor/prescriptions/new?patientId=${a.patientId}`}
                      className="btn-secondary px-3 py-1.5 text-xs text-primary-700"
                    >
                      <ClipboardPlus className="h-3.5 w-3.5" />
                      Write Rx
                    </Link>
                    <button
                      onClick={() => updateStatus(a._id, "completed")}
                      className="btn-secondary px-3 py-1.5 text-xs text-emerald-700"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => updateStatus(a._id, "cancelled")}
                      className="btn-secondary px-3 py-1.5 text-xs text-rose-600"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </SidebarLayout>
  );
}
