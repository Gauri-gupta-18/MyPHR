import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ClipboardPlus,
  ShieldAlert,
  User,
} from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorPatientView() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/doctor/patients/${encodeURIComponent(id)}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.friendlyMessage))
      .finally(() => setLoading(false));
  }, [id]);

  const patient = data?.patient;

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Patient Medical Record"
      subtitle={patient ? `${patient.fullName} (${patient.healthID})` : "Patient lookup"}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/doctor/patients" className="btn-secondary px-3.5 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
        {patient && (
          <Link to={`/doctor/prescriptions/new?patientId=${patient._id}`} className="btn-primary">
            <ClipboardPlus className="h-4 w-4" />
            Issue New Prescription
          </Link>
        )}
      </div>

      {loading && <LoadingSpinner label="Retrieving patient dossier..." />}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                  <User className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{patient.fullName}</h2>
                  <p className="font-mono text-sm font-semibold text-primary-700">
                    {patient.healthID}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {patient.age} yrs • {patient.gender} • DOB: {formatDate(patient.dob)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge value={`Blood: ${patient.bloodGroup}`} variant="blood" />
                {patient.allergies && patient.allergies.toLowerCase() !== "none" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Allergy: {patient.allergies}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Mobile</p>
                <p className="mt-0.5 font-semibold text-slate-900">{patient.mobile}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Email</p>
                <p className="mt-0.5 font-semibold text-slate-900">{patient.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Weight / Height</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {patient.weight ? `${patient.weight} kg` : "—"} /{" "}
                  {patient.height ? `${patient.height} cm` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Emergency Contact</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {patient.contactPerson?.name?.firstName
                    ? `${patient.contactPerson.name.firstName} (${patient.contactPerson.mobile})`
                    : "—"}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Existing Medical Conditions
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {patient.diseases?.length ? (
                  patient.diseases.map((d, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200"
                    >
                      {d.disease} {d.yrs ? `(${d.yrs} yrs)` : ""}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No chronic conditions documented.</span>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              Prescription History ({data.prescriptions.length})
            </h3>
            {data.prescriptions.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                No prescriptions issued for this patient yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.prescriptions.map((rx) => (
                  <Link
                    key={rx._id}
                    to={`/doctor/prescriptions/${rx._id}`}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-primary-200"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{rx.diagnosis}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {rx.doctor} • {rx.doctorSpecialty} • {formatDate(rx.createdAt)}
                      </p>
                      <p className="mt-1 font-mono text-xs font-semibold text-primary-700">
                        {rx.prescriptionID} • {rx.medicines?.length || 0} medicine(s)
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
