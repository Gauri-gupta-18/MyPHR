import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import api, { formatDate, formatDateTime } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { ADMIN_NAV } from "./adminNav";

export default function AdminReports() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/admin/prescriptions"), api.get("/admin/logs")])
      .then(([rxRes, logRes]) => {
        setPrescriptions(rxRes.data.prescriptions || []);
        setLogs(logRes.data.logs || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const header = ["Prescription ID", "Patient", "Health ID", "Doctor", "Diagnosis", "Date"];
    const rows = prescriptions.map((r) => [
      r.prescriptionID,
      `"${r.patientName}"`,
      r.patientHealthID,
      `"${r.doctor}"`,
      `"${r.diagnosis}"`,
      formatDate(r.createdAt),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "myphr-prescriptions-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      title="Reports & Audit Logs"
      subtitle="Export prescription reports and inspect complete security audit history"
    >
      {loading ? (
        <LoadingSpinner label="Generating reports..." />
      ) : (
        <div className="space-y-6">
          <div className="card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900">
                All Issued Prescriptions ({prescriptions.length})
              </h3>
              <button onClick={exportCsv} className="btn-primary px-3.5 py-2 text-xs">
                <Download className="h-3.5 w-3.5" />
                Export CSV Report
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Rx ID</th>
                    <th className="px-4 py-2.5">Patient</th>
                    <th className="px-4 py-2.5">Doctor</th>
                    <th className="px-4 py-2.5">Diagnosis</th>
                    <th className="px-4 py-2.5">Medicines</th>
                    <th className="px-4 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prescriptions.map((r) => (
                    <tr key={r._id}>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-primary-700">
                        {r.prescriptionID}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{r.patientName}</td>
                      <td className="px-4 py-2.5 text-slate-600">{r.doctor}</td>
                      <td className="px-4 py-2.5 text-slate-800">{r.diagnosis}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">
                        {r.medicines?.length || 0} item(s)
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              System Audit Logs ({logs.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Timestamp</th>
                    <th className="px-4 py-2.5">Actor</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Action</th>
                    <th className="px-4 py-2.5">Target</th>
                    <th className="px-4 py-2.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((l) => (
                    <tr key={l._id}>
                      <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(l.timestamp)}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{l.actorName}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge value={l.actorRole} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-primary-700">
                        {l.action}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{l.target}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">{l.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
