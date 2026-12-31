import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardPlus, Search, Users } from "lucide-react";
import api from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchPatients = async (q = "") => {
    setLoading(true);
    try {
      const { data } = await api.get(`/doctor/patients?q=${encodeURIComponent(q)}`);
      setPatients(data.patients || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPatients(query);
  };

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Patient Directory"
      subtitle="Search patients by Health ID, Name, Email, Mobile, Aadhaar, or Blood Group"
    >
      <form onSubmit={handleSearch} className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Health ID, Name, Aadhaar, or Blood Group..."
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-primary">
          Search
        </button>
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              fetchPatients("");
            }}
            className="btn-secondary"
          >
            Reset
          </button>
        )}
      </form>

      {loading ? (
        <LoadingSpinner label="Searching patient records..." />
      ) : patients.length === 0 ? (
        <div className="card p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-800">No matching patients found</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Health ID</th>
                  <th className="px-5 py-3.5">Patient Name</th>
                  <th className="px-5 py-3.5">Age / Gender</th>
                  <th className="px-5 py-3.5">Blood Group</th>
                  <th className="px-5 py-3.5">Mobile</th>
                  <th className="px-5 py-3.5">Allergies</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-primary-700">
                      {p.healthID}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{p.fullName}</p>
                      <p className="text-xs text-slate-500">{p.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {p.age} yrs • {p.gender}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={p.bloodGroup} variant="blood" />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.mobile}</td>
                    <td className="px-5 py-3.5">
                      {p.allergies && p.allergies.toLowerCase() !== "none" ? (
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          {p.allergies}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/doctor/prescriptions/new?patientId=${p._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1.5 text-xs font-bold text-primary-700 hover:bg-primary-100"
                        >
                          <ClipboardPlus className="h-3.5 w-3.5" />
                          Add Rx
                        </Link>
                        <Link
                          to={`/doctor/patients/${p._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          Record
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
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
