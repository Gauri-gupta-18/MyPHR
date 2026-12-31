import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Stethoscope } from "lucide-react";
import api from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import Modal from "../../components/Modal";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useToast } from "../../context/ToastContext";
import { ADMIN_NAV } from "./adminNav";

export default function AdminDoctors() {
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    surName: "",
    org: "MyPHR City Multispeciality Hospital",
    specialty: "",
    experienceYears: 5,
    gender: "Male",
    mobile: "",
    email: "",
    availability: "Mon - Sat, 9:00 AM - 5:00 PM",
    password: "",
  });

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/doctors");
      setDoctors(data.doctors || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/admin/doctors", {
        name: { firstName: form.firstName, surName: form.surName },
        org: form.org,
        specialty: form.specialty,
        experienceYears: Number(form.experienceYears),
        gender: form.gender,
        mobile: form.mobile,
        email: form.email,
        availability: form.availability,
        password: form.password,
      });
      toast.success(data.message);
      setModalOpen(false);
      setForm({
        firstName: "",
        surName: "",
        org: "MyPHR City Multispeciality Hospital",
        specialty: "",
        experienceYears: 5,
        gender: "Male",
        mobile: "",
        email: "",
        availability: "Mon - Sat, 9:00 AM - 5:00 PM",
        password: "",
      });
      loadDoctors();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Remove Dr. ${d.fullName} from the system?`)) return;
    try {
      const { data } = await api.delete(`/admin/doctors/${d._id}`);
      toast.success(data.message);
      loadDoctors();
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  return (
    <SidebarLayout
      navItems={ADMIN_NAV}
      title="Manage Doctors"
      subtitle="Register new physicians and manage active clinical staff"
    >
      <div className="mb-6 flex justify-end">
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Register New Doctor
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading doctors..." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <div key={d._id} className="card flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-primary-700">{d.doctorID}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-slate-900">Dr. {d.fullName}</h3>
                <p className="text-sm font-semibold text-primary-700">{d.specialty}</p>
                <p className="mt-1 text-xs text-slate-600">{d.org}</p>
                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p>Email: {d.email}</p>
                  <p>Mobile: {d.mobile}</p>
                  <p>Experience: {d.experienceYears} yrs</p>
                  <p>{d.availability}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(d)}
                className="btn-secondary w-full justify-center py-2 text-xs text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Doctor
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register New Doctor" size="md">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">First Name *</label>
              <input className="input-field" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Surname *</label>
              <input className="input-field" value={form.surName} onChange={(e) => setForm({ ...form, surName: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Specialty *</label>
              <input className="input-field" placeholder="e.g. Cardiology" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Experience (yrs)</label>
              <input type="number" className="input-field" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Hospital / Organization *</label>
            <input className="input-field" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Email *</label>
              <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label-text">Mobile (10 digits) *</label>
              <input maxLength={10} className="input-field" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label-text">Temporary Password *</label>
            <input type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Register Doctor
            </button>
          </div>
        </form>
      </Modal>
    </SidebarLayout>
  );
}
