import React, { useEffect, useState, useCallback } from "react";
import { Mail, Send, Check } from "lucide-react";
import api, { formatDateTime } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import Modal from "../../components/Modal";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorMessages() {
  const { user } = useAuth();
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ recipientId: "", subject: "", body: "" });

  const loadData = useCallback(async () => {
    try {
      const [mRes, pRes] = await Promise.all([
        api.get("/doctor/messages"),
        api.get("/doctor/patients"),
      ]);
      setMessages(mRes.data.messages || []);
      setPatients(pRes.data.patients || []);
      if (pRes.data.patients?.length) {
        setForm((p) => ({ ...p, recipientId: p.recipientId || pRes.data.patients[0]._id }));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await api.post("/doctor/messages", form);
      toast.success("Message sent to patient.");
      setModalOpen(false);
      setForm((p) => ({ ...p, subject: "", body: "" }));
      loadData();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  const markRead = async (id) => {
    await api.patch(`/doctor/messages/${id}/read`);
    loadData();
  };

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Patient Messages"
      subtitle="Respond to patient follow-ups and care questions"
    >
      <div className="mb-6 flex justify-end">
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Send className="h-4 w-4" />
          Message a Patient
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading messages..." />
      ) : messages.length === 0 ? (
        <div className="card p-10 text-center">
          <Mail className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-800">No messages yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => {
            const isIncoming = String(m.recipientId) === String(user?._id);
            return (
              <div
                key={m._id}
                className={`card ${isIncoming && !m.read ? "border-sky-300 bg-sky-50/40" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-primary-700">
                      {isIncoming ? `From: ${m.senderName}` : `To: ${m.recipientName}`} •{" "}
                      {m.patientHealthID}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900">{m.subject}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{formatDateTime(m.createdAt)}</span>
                    {isIncoming && !m.read && (
                      <button
                        onClick={() => markRead(m._id)}
                        className="inline-flex items-center gap-1 rounded-full bg-primary-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <Check className="h-3 w-3" /> Mark read
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{m.body}</p>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Send Message to Patient" size="md">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="label-text">Patient</label>
            <select
              className="input-field"
              value={form.recipientId}
              onChange={(e) => setForm({ ...form, recipientId: e.target.value })}
              required
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.fullName} ({p.healthID})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Subject</label>
            <input
              className="input-field"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Message</label>
            <textarea
              rows={4}
              className="input-field"
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Send Message
            </button>
          </div>
        </form>
      </Modal>
    </SidebarLayout>
  );
}
