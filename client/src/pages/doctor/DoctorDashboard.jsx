import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardPlus,
  FileText,
  MessageSquare,
  Search,
  Stethoscope,
  Users,
} from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/doctor/dashboard")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleQuickLookup = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/doctor/patients/${encodeURIComponent(searchId.trim())}`);
    }
  };

  const doc = data?.doctor;

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Doctor Dashboard"
      subtitle={doc ? `Dr. ${doc.fullName} • ${doc.specialty} (${doc.org})` : "Clinical workspace"}
    >
      {loading && <LoadingSpinner label="Loading clinical dashboard..." />}

      {data && (
        <div className="space-y-6">
          {/* Quick Patient Lookup */}
          <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-sky-900 p-6 text-white shadow-elevated">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-300">
                  <Stethoscope className="h-3.5 w-3.5" />
                  {doc.doctorID} • {doc.availability}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">Dr. {doc.fullName}</h2>
                <p className="mt-1 text-sm text-slate-300">
                  {doc.specialty} • {doc.org}
                </p>
              </div>
              <form onSubmit={handleQuickLookup} className="flex w-full max-w-md gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="Lookup Health ID (e.g. PHR-2026-100001)"
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-300 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/30"
                  />
                </div>
                <button type="submit" className="btn-primary whitespace-nowrap">
                  Lookup
                </button>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Patients"
              value={data.stats.totalPatients}
              subtitle="Registered in MyPHR"
              icon={Users}
              accent="blue"
            />
            <StatCard
              title="Prescriptions Issued"
              value={data.stats.prescriptionsIssued}
              subtitle="By you"
              icon={FileText}
              accent="primary"
            />
            <StatCard
              title="Pending Requests"
              value={data.stats.pendingAppointments}
              subtitle={`${data.stats.prescriptionRequests} Rx renewal requests`}
              icon={CalendarCheck}
              accent="amber"
            />
            <StatCard
              title="Unread Messages"
              value={data.stats.unreadMessages}
              subtitle="Patient inquiries"
              icon={MessageSquare}
              accent="violet"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Prescriptions */}
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recently Issued Prescriptions</h3>
                <Link
                  to="/doctor/prescriptions/new"
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  <ClipboardPlus className="h-3.5 w-3.5" />
                  New Rx
                </Link>
              </div>
              {data.recentPrescriptions.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  You haven&apos;t issued any prescriptions yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentPrescriptions.map((rx) => (
                    <Link
                      key={rx._id}
                      to={`/doctor/prescriptions/${rx._id}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-primary-200"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {rx.patientName} — {rx.diagnosis}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-primary-700">
                          {rx.prescriptionID} • {rx.patientHealthID} • {formatDate(rx.createdAt)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Schedule & Requests */}
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Upcoming Schedule &amp; Requests</h3>
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-bold text-primary-600 hover:underline"
                >
                  Manage All
                </Link>
              </div>
              {data.pendingAppointments.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No pending appointments or prescription requests.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.pendingAppointments.map((a) => (
                    <div
                      key={a._id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {a.patientName}{" "}
                          <span className="font-mono text-xs font-medium text-primary-700">
                            ({a.patientHealthID})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(a.date)} at {a.timeSlot}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-600">{a.reason}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <StatusBadge value={a.status} />
                        <StatusBadge value={a.type} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
