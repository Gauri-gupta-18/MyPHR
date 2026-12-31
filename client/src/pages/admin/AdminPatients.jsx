import React, { useEffect, useState, useCallback } from "react";
import { Search, Trash2 } from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useToast } from "../../context/ToastContext";
import { ADMIN_NAV } from "./adminNav";

export default function AdminPatients() {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPatients = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/patients?q=${encodeURIComponent(q)}`);
      setPatients(data.patients || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleDelete = async (p) => {
    if (!window.confirm(`Remove patient ${p.fullName} (${p.healthID})?`)) return;
    try {
      const { data } = await api.delete(`/admin/patients/${p._id}`);
      toast.success(data.message);
      loadPatients(query);
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      title="Manage Patients"
      subtitle="View, search, and administer registered patient accounts"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadPatients(query);
        }}
        className="mb-6 flex flex-wrap gap-3"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder="Search name, Health ID, email, or mobile..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading patients..." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Health ID</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Blood</th>
                  <th className="px-5 py-3.5">Mobile</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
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
                    <td className="px-5 py-3.5">
                      <StatusBadge value={p.bloodGroup} variant="blood" />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.mobile}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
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
