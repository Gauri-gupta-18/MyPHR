import React, { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck,
  Database,
  FileText,
  Stethoscope,
  Users,
} from "lucide-react";
import api, { formatDateTime } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { ADMIN_NAV } from "./adminNav";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const maxBlood = Math.max(
    1,
    ...(data?.bloodGroupDistribution || []).map((b) => b.count)
  );
  const maxDiag = Math.max(1, ...(data?.topDiagnoses || []).map((d) => d.count));

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      title="Admin Console"
      subtitle="System-wide health metrics, user management, and security audit overview"
    >
      {loading && <LoadingSpinner label="Loading system analytics..." />}

      {data && (
        <div className="space-y-6">
          {/* DB Mode Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Database className="h-[18px] w-[18px]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Active Storage Engine
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {data.dbMode === "mongodb"
                    ? "MongoDB (Mongoose ODM)"
                    : "Persistent Local JSON Store (./data/local-db.json)"}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              <Activity className="h-3.5 w-3.5" />
              System Healthy
            </span>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Registered Patients"
              value={data.stats.totalPatients}
              icon={Users}
              accent="primary"
            />
            <StatCard
              title="Active Doctors"
              value={data.stats.totalDoctors}
              icon={Stethoscope}
              accent="blue"
            />
            <StatCard
              title="Digital Prescriptions"
              value={data.stats.totalPrescriptions}
              icon={FileText}
              accent="emerald"
            />
            <StatCard
              title="Total Appointments"
              value={data.stats.totalAppointments}
              subtitle={`${data.stats.pendingAppointments} pending approval`}
              icon={CalendarCheck}
              accent="amber"
            />
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-4 text-base font-bold text-slate-900">
                Blood Group Distribution
              </h3>
              <div className="space-y-3">
                {data.bloodGroupDistribution.map((item) => (
                  <div key={item.group}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{item.group}</span>
                      <span className="text-slate-500">{item.count} patient(s)</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all"
                        style={{ width: `${(item.count / maxBlood) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="mb-4 text-base font-bold text-slate-900">
                Common Recorded Diagnoses
              </h3>
              {data.topDiagnoses.length === 0 ? (
                <p className="text-sm text-slate-500">No diagnosis data yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.topDiagnoses.map((item) => (
                    <div key={item.name}>
                      <div className="mb-1 flex justify-between text-xs font-semibold gap-3">
                        <span className="truncate text-slate-700">{item.name}</span>
                        <span className="shrink-0 text-slate-500">{item.count} Rx</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-600 to-primary-400 transition-all"
                          style={{ width: `${(item.count / maxDiag) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Audit Activity */}
          <div className="card">
            <h3 className="mb-4 text-base font-bold text-slate-900">Recent System Activity</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Actor</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Action</th>
                    <th className="px-4 py-2.5">Details</th>
                    <th className="px-4 py-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{log.actorName}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge value={log.actorRole} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-primary-700">
                        {log.action}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">{log.details}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(log.timestamp)}
                      </td>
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
