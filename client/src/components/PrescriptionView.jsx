import React from "react";
import {
  Activity,
  Calendar,
  FileText,
  Hospital,
  Pill,
  Printer,
  Stethoscope,
  User,
  ClipboardList,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "../api/client";
import StatusBadge from "./StatusBadge";

export default function PrescriptionView({ prescription, showPrintButton = true }) {
  if (!prescription) return null;

  return (
    <div className="print-container overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-primary-800 px-6 py-6 text-white sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Hospital className="h-6 w-6 text-primary-200" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary-200">
                Digital Medical Prescription
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold">{prescription.hospital || "MyPHR City Hospital"}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Stethoscope className="h-3.5 w-3.5 text-primary-300" />
                  {prescription.doctor}
                </span>
                <span className="text-primary-200">{prescription.doctorSpecialty || "General Medicine"}</span>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="inline-block rounded-lg bg-white/15 px-3 py-1 font-mono text-xs font-bold tracking-wider">
              {prescription.prescriptionID}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-200 sm:justify-end">
              <Calendar className="h-3.5 w-3.5" />
              Issued: {formatDate(prescription.createdAt)}
            </p>
            {showPrintButton && (
              <button
                onClick={() => window.print()}
                className="no-print mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-navy-900 shadow transition hover:bg-primary-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-6 p-6 sm:p-8">
        {/* Patient Details Strip */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Patient Name</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <User className="h-3.5 w-3.5 text-primary-600" />
              {prescription.patientName}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Health ID</p>
            <p className="mt-1 font-mono text-sm font-semibold text-primary-700">
              {prescription.patientHealthID}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Age</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {prescription.patientAge ? `${prescription.patientAge} yrs` : "—"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Blood Group</p>
            <div className="mt-1">
              {prescription.patientBloodGroup ? (
                <StatusBadge value={prescription.patientBloodGroup} variant="blood" />
              ) : (
                <span className="text-sm text-slate-500">—</span>
              )}
            </div>
          </div>
        </div>

        {/* Diagnosis & Procedure */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-primary-100 bg-primary-50/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary-800">
              <Activity className="h-4 w-4" />
              Diagnosis
            </p>
            <p className="mt-1.5 text-base font-bold text-slate-900">{prescription.diagnosis}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
              <ClipboardList className="h-4 w-4" />
              Tests / Procedure Conducted
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-800">
              {prescription.procedureConducted || "Clinical evaluation"}
            </p>
          </div>
        </div>

        {/* Chief Complaints */}
        {prescription.chiefComplaints?.length > 0 && (
          <div>
            <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Health Complaints & Clinical Findings
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Complaint</th>
                    <th className="px-4 py-2.5">Duration</th>
                    <th className="px-4 py-2.5">Clinical Finding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prescription.chiefComplaints.map((c, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{c.complaint}</td>
                      <td className="px-4 py-2.5 text-slate-600">{c.duration || "—"}</td>
                      <td className="px-4 py-2.5 text-slate-600">{c.finding || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Medicines */}
        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Pill className="h-4 w-4 text-primary-600" />
            Rx — Prescribed Medicines & Instructions
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy-900 text-xs font-semibold uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Dosage</th>
                  <th className="px-4 py-3">Frequency</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Instructions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(prescription.medicines || []).map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{m.medicineName}</td>
                    <td className="px-4 py-3 text-slate-600">{m.type || "Tablet"}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{m.dosage || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-700">
                      {m.frequency || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{m.duration || "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{m.instructions || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Doctor's Advice & Follow-up */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 md:col-span-2">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
              <FileText className="h-4 w-4" />
              Doctor&apos;s Advice & Precautions
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {prescription.advice || "Follow the prescribed schedule and consult if symptoms persist."}
            </p>
            {prescription.notes && (
              <p className="mt-2 border-t border-emerald-200/70 pt-2 text-xs font-medium text-emerald-900">
                Note: {prescription.notes}
              </p>
            )}
          </div>
          <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Next Follow-Up</p>
            <p className="mt-1.5 text-lg font-extrabold text-primary-700">
              {prescription.followUpDate ? formatDate(prescription.followUpDate) : "As Needed"}
            </p>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-slate-200 pt-5 text-xs text-slate-500">
          <p>
            Generated electronically by <strong className="text-slate-700">MyPHR Public Health Record Management System</strong>.
          </p>
          <div className="text-right">
            <p className="font-bold text-slate-800">{prescription.doctor}</p>
            <p>{prescription.doctorSpecialty}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
