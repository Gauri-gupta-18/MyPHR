import React, { useEffect, useState, useCallback } from "react";
import { Mail, Send, Check } from "lucide-react";
import api, { formatDateTime } from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import Modal from "../../components/Modal";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { PATIENT_NAV } from "./patientNav";

export default function PatientMessages() {
  const { user } = useAuth();
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ recipientId: "", subject: "", body: "" });

  const loadData = useCallback(async () => {
    try {
      const [mRes, dRes] = await Promise.all([
        api.get("/patient/messages"),
        api.get("/patient/doctors"),
      ]);
      setMessages(mRes.data.messages || []);
      setDoctors(dRes.data.doctors || []);
      if (dRes.data.doctors?.length) {
        setForm((p) => ({ ...p, recipientId: p.recipientId || dRes.data.doctors[0]._id }));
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

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await api.post("/patient/messages", form);
      toast.success("Message sent to doctor.");
      setModalOpen(false);
      setForm((p) => ({ ...p, subject: "", body: "" }));
      loadData();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  const markRead = async (id) => {
    await api.patch(`/patient/messages/${id}/read`);
    loadData();
  };

  return (
    <SidebarLayout
      navItems={PATIENT_NAV}
      title="Secure Messages"
      subtitle="Communicate directly with your healthcare providers"
    >
      <div className="mb-6 flex justify-end">
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Send className="h-4 w-4" />
          New Message to Doctor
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
                className={`card ${isIncoming && !m.read ? "border-primary-300 bg-primary-50/30" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-primary-700">
                      {isIncoming ? `From: ${m.senderName}` : `To: ${m.recipientName}`}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Send Secure Message" size="md">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="label-text">Doctor</label>
            <select
              className="input-field"
              value={form.recipientId}
              onChange={(e) => setForm({ ...form, recipientId: e.target.value })}
              required
            >
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  Dr. {d.fullName} — {d.specialty}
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
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </div>
        </form>
      </Modal>
    </SidebarLayout>
  );
}
