import React, { useEffect, useState, useCallback } from "react";
import { CalendarCheck, Plus, XCircle } from "lucide-react";
import api, { formatDate } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useToast } from "../../context/ToastContext";
import { PATIENT_NAV } from "./patientNav";

export default function PatientAppointments() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    doctorId: "",
    date: "",
    timeSlot: "10:00 AM",
    type: "consultation",
    reason: "",
  });

  const loadData = useCallback(async () => {
    try {
      const [aRes, dRes] = await Promise.all([
        api.get("/patient/appointments"),
        api.get("/patient/doctors"),
      ]);
      setAppointments(aRes.data.appointments || []);
      setDoctors(dRes.data.doctors || []);
      if (dRes.data.doctors?.length && !form.doctorId) {
        setForm((prev) => ({ ...prev, doctorId: dRes.data.doctors[0]._id }));
      }
    } catch (err) {
      toast.error(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/patient/appointments", form);
      toast.success(data.message);
      setModalOpen(false);
      setForm((prev) => ({ ...prev, date: "", reason: "" }));
      loadData();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  const handleCancel = async (id) => {
    try {
      const { data } = await api.patch(`/patient/appointments/${id}/cancel`);
      toast.info(data.message);
      loadData();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  return (
    <SidebarLayout
      navItems={PATIENT_NAV}
      title="Appointments & Prescription Requests"
      subtitle="Book doctor consultations or request prescription renewals"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Total requests: <strong>{appointments.length}</strong>
        </p>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Appointment / Rx Request
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <div className="card p-10 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-800">No appointments yet</p>
          <button onClick={() => setModalOpen(true)} className="btn-primary mt-4">
            Schedule Your First Visit
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a._id} className="card flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-bold text-slate-900">{a.doctorName}</p>
                  <StatusBadge value={a.type} />
                  <StatusBadge value={a.status} />
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {a.doctorSpecialty} • {formatDate(a.date)} at {a.timeSlot}
                </p>
                <p className="mt-1.5 text-sm text-slate-700">{a.reason}</p>
                {a.notes && (
                  <p className="mt-1 text-xs font-medium text-primary-700">
                    Doctor Note: {a.notes}
                  </p>
                )}
              </div>
              {["pending", "confirmed"].includes(a.status) && (
                <button
                  onClick={() => handleCancel(a._id)}
                  className="btn-secondary px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Appointment or Request Prescription"
        subtitle="Select a specialist and preferred date/time."
        size="md"
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="label-text">Request Type</label>
            <select
              className="input-field"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="consultation">Doctor Consultation</option>
              <option value="prescription_request">Prescription Renewal Request</option>
              <option value="follow_up">Follow-up Visit</option>
            </select>
          </div>
          <div>
            <label className="label-text">Select Doctor</label>
            <select
              className="input-field"
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              required
            >
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  Dr. {d.fullName} — {d.specialty} ({d.org})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Preferred Date</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Time Slot</label>
              <select
                className="input-field"
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              >
                {["09:30 AM", "10:00 AM", "10:30 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:30 PM"].map(
                  (slot) => (
                    <option key={slot}>{slot}</option>
                  )
                )}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Reason / Symptoms</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Briefly describe your symptoms or prescription refill needed..."
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </SidebarLayout>
  );
}
