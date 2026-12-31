import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  Droplets,
  FileText,
  HeartPulse,
  MessageSquare,
  UserCog,
  ShieldAlert,
} from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { PATIENT_NAV } from "./patientNav";

export default function PatientDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/patient/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.friendlyMessage))
      .finally(() => setLoading(false));
  }, []);

  const patient = data?.patient;

  return (
    <SidebarLayout
      navItems={PATIENT_NAV}
      title="Patient Dashboard"
      subtitle={patient ? `Welcome back, ${patient.fullName}` : "Your personal health overview"}
    >
      {loading && <LoadingSpinner label="Loading your health dashboard..." />}
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Health ID Banner Card */}
          <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-primary-800 p-6 text-white shadow-elevated">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary-200">
                  Digital Health Identity Card
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">{patient.fullName}</h2>
                <p className="mt-1 font-mono text-sm font-semibold text-primary-200">
                  Health ID: {patient.healthID}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                    Blood Group: {patient.bloodGroup}
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                    Age: {patient.age} yrs • {patient.gender}
                  </span>
                  {patient.allergies && patient.allergies.toLowerCase() !== "none" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/30 px-3 py-1 font-semibold text-rose-100 ring-1 ring-rose-300/40">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Allergy: {patient.allergies}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/patient/records"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy-900 transition hover:bg-primary-50"
                >
                  <FileText className="h-4 w-4" />
                  View Records
                </Link>
                <Link
                  to="/patient/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <UserCog className="h-4 w-4" />
                  Update Info
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Prescriptions"
              value={data.stats.totalPrescriptions}
              subtitle="Recorded digital prescriptions"
              icon={FileText}
              accent="primary"
            />
            <StatCard
              title="Upcoming Visits"
              value={data.stats.upcomingAppointments}
              subtitle="Confirmed & pending"
              icon={CalendarCheck}
              accent="blue"
            />
            <StatCard
              title="Conditions"
              value={data.stats.chronicConditions}
              subtitle="Documented medical history"
              icon={HeartPulse}
              accent="rose"
            />
            <StatCard
              title="Unread Messages"
              value={data.stats.unreadMessages}
              subtitle="Messages from doctors"
              icon={MessageSquare}
              accent="violet"
            />
          </div>

          {/* Two Column Content */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Prescriptions */}
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recent Prescriptions</h3>
                <Link
                  to="/patient/records"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.recentPrescriptions.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No prescriptions recorded yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentPrescriptions.map((rx) => (
                    <Link
                      key={rx._id}
                      to={`/patient/prescriptions/${rx._id}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-primary-200 hover:bg-primary-50/30"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{rx.diagnosis}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {rx.doctor} • {rx.doctorSpecialty}
                        </p>
                        <p className="mt-1 font-mono text-[11px] font-semibold text-primary-700">
                          {rx.prescriptionID} • {formatDate(rx.createdAt)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Appointments */}
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Upcoming Appointments</h3>
                <Link
                  to="/patient/appointments"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:underline"
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.upcomingAppointments.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-6 text-center">
                  <p className="text-sm text-slate-500">No upcoming appointments.</p>
                  <Link to="/patient/appointments" className="btn-primary mt-3 px-4 py-2 text-xs">
                    Book Consultation
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.upcomingAppointments.map((a) => (
                    <div
                      key={a._id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{a.doctorName}</p>
                        <p className="text-xs text-slate-500">
                          {a.doctorSpecialty} • {formatDate(a.date)} at {a.timeSlot}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-600">{a.reason}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusBadge value={a.status} />
                        <StatusBadge value={a.type} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Emergency Contact & Medical History Summary */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="card">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Droplets className="h-4 w-4 text-rose-500" />
                Medical History &amp; Vitals
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Blood</p>
                  <p className="mt-1 text-base font-extrabold text-rose-600">{patient.bloodGroup}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Weight</p>
                  <p className="mt-1 text-base font-extrabold text-slate-900">
                    {patient.weight ? `${patient.weight} kg` : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Height</p>
                  <p className="mt-1 text-base font-extrabold text-slate-900">
                    {patient.height ? `${patient.height} cm` : "—"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(patient.diseases || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No chronic conditions reported.</p>
                ) : (
                  patient.diseases.map((d, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200"
                    >
                      {d.disease} {d.yrs ? `(${d.yrs} yrs)` : ""}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="card">
              <h3 className="text-base font-bold text-slate-900">Emergency Contact</h3>
              {patient.contactPerson?.name?.firstName ? (
                <div className="mt-3 space-y-1.5 text-sm text-slate-700">
                  <p className="font-bold text-slate-900">
                    {patient.contactPerson.name.firstName} {patient.contactPerson.name.surName}
                    {patient.contactPerson.relation && (
                      <span className="ml-2 text-xs font-semibold text-primary-700">
                        ({patient.contactPerson.relation})
                      </span>
                    )}
                  </p>
                  <p>Mobile: {patient.contactPerson.mobile || "—"}</p>
                  <p>Email: {patient.contactPerson.email || "—"}</p>
                  <p>Address: {patient.contactPerson.address || "—"}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  No emergency contact added yet. Update your profile to add one.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
