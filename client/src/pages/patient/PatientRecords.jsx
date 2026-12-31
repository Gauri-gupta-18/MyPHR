import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Search, Stethoscope, Calendar } from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import LoadingSpinner from "../../components/LoadingSpinner";
import { PATIENT_NAV } from "./patientNav";

export default function PatientRecords() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/patient/prescriptions")
      .then((res) => setPrescriptions(res.data.prescriptions || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = prescriptions.filter((rx) => {
    const q = query.toLowerCase();
    return (
      rx.diagnosis?.toLowerCase().includes(q) ||
      rx.doctor?.toLowerCase().includes(q) ||
      rx.prescriptionID?.toLowerCase().includes(q) ||
      (rx.medicines || []).some((m) => m.medicineName?.toLowerCase().includes(q))
    );
  });

  return (
    <SidebarLayout
      navItems={PATIENT_NAV}
      title="Health Records & Prescriptions"
      subtitle="Click any prescription to view complete doctor advice, diagnosis, and medicines"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by diagnosis, doctor, medicine, or Rx ID..."
            className="input-field pl-10"
          />
        </div>
        <span className="text-sm font-semibold text-slate-500">
          Showing {filtered.length} of {prescriptions.length} prescriptions
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching your medical records..." />
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-800">No prescriptions found</p>
          <p className="mt-1 text-sm text-slate-500">
            Prescriptions issued by your doctors will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((rx) => (
            <Link
              key={rx._id}
              to={`/patient/prescriptions/${rx._id}`}
              className="card group flex flex-col justify-between gap-4 transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-elevated"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-lg bg-primary-50 px-2.5 py-1 font-mono text-xs font-bold text-primary-700">
                    {rx.prescriptionID}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(rx.createdAt)}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-primary-700">
                  {rx.diagnosis}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                  <Stethoscope className="h-4 w-4 text-primary-500" />
                  {rx.doctor} • {rx.doctorSpecialty}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(rx.medicines || []).slice(0, 3).map((m, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {m.medicineName}
                    </span>
                  ))}
                  {rx.medicines?.length > 3 && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                      +{rx.medicines.length - 3} more
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-primary-600">
                <span>View Full Prescription &amp; Print</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </SidebarLayout>
  );
}
