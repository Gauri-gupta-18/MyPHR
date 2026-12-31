import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Lock } from "lucide-react";
import api from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { PATIENT_NAV } from "./patientNav";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function PatientProfile() {
  const toast = useToast();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);
  const [diseases, setDiseases] = useState([]);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  useEffect(() => {
    api
      .get("/patient/profile")
      .then(({ data }) => {
        const p = data.patient;
        setForm({
          firstName: p.name?.firstName || "",
          middleName: p.name?.middleName || "",
          surName: p.name?.surName || "",
          dob: p.dob ? p.dob.slice(0, 10) : "",
          gender: p.gender || "Male",
          mobile: p.mobile || "",
          bloodGroup: p.bloodGroup || "O+",
          weight: p.weight || "",
          height: p.height || "",
          allergies: p.allergies || "",
          building: p.address?.building || "",
          city: p.address?.city || "",
          taluka: p.address?.taluka || "",
          district: p.address?.district || "",
          state: p.address?.state || "",
          pincode: p.address?.pincode || "",
          contactFirstName: p.contactPerson?.name?.firstName || "",
          contactSurName: p.contactPerson?.name?.surName || "",
          contactMobile: p.contactPerson?.mobile || "",
          contactEmail: p.contactPerson?.email || "",
          contactRelation: p.contactPerson?.relation || "",
          contactAddress: p.contactPerson?.address || "",
          healthID: p.healthID,
          email: p.email,
          adharCard: p.adharCard,
        });
        setDiseases(p.diseases?.length ? p.diseases : [{ disease: "", yrs: "" }]);
      })
      .catch((err) => toast.error(err.friendlyMessage))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: {
          firstName: form.firstName,
          middleName: form.middleName,
          surName: form.surName,
        },
        dob: form.dob,
        gender: form.gender,
        mobile: form.mobile,
        bloodGroup: form.bloodGroup,
        weight: form.weight,
        height: form.height,
        allergies: form.allergies,
        address: {
          building: form.building,
          city: form.city,
          taluka: form.taluka,
          district: form.district,
          state: form.state,
          pincode: form.pincode,
        },
        diseases: diseases.filter((d) => d.disease.trim()),
        contactPerson: {
          name: { firstName: form.contactFirstName, surName: form.contactSurName },
          mobile: form.contactMobile,
          email: form.contactEmail,
          relation: form.contactRelation,
          address: form.contactAddress,
        },
      };
      const { data } = await api.put("/patient/profile", payload);
      refreshUser(data.patient);
      toast.success(data.message || "Health record updated!");
    } catch (err) {
      toast.error(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/auth/password", pwForm);
      toast.success(data.message);
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.friendlyMessage);
    }
  };

  if (loading || !form) {
    return (
      <SidebarLayout navItems={PATIENT_NAV} title="Update Health Record">
        <LoadingSpinner label="Loading profile..." />
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout
      navItems={PATIENT_NAV}
      title="Update Health Record"
      subtitle={`Health ID: ${form.healthID} • ${form.email}`}
    >
      <div className="space-y-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="card space-y-4">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">First Name</label>
                <input className="input-field" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
              </div>
              <div>
                <label className="label-text">Middle Name</label>
                <input className="input-field" value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Surname</label>
                <input className="input-field" value={form.surName} onChange={(e) => setForm({ ...form, surName: e.target.value })} required />
              </div>
              <div>
                <label className="label-text">Date of Birth</label>
                <input type="date" className="input-field" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Gender</label>
                <select className="input-field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="label-text">Blood Group</label>
                <select className="input-field" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Mobile</label>
                <input className="input-field" maxLength={10} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Weight (kg)</label>
                <input className="input-field" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Height (cm)</label>
                <input className="input-field" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
              </div>
              <div className="sm:col-span-3">
                <label className="label-text">Known Allergies</label>
                <input className="input-field" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="e.g. Penicillin, Aspirin, None" />
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Medical History</h2>
              <button type="button" onClick={() => setDiseases([...diseases, { disease: "", yrs: "" }])} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Condition
              </button>
            </div>
            <div className="space-y-2.5">
              {diseases.map((d, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    className="input-field flex-1"
                    placeholder="Condition / Disease"
                    value={d.disease}
                    onChange={(e) =>
                      setDiseases(diseases.map((row, i) => (i === idx ? { ...row, disease: e.target.value } : row)))
                    }
                  />
                  <input
                    className="input-field w-28"
                    placeholder="Years"
                    value={d.yrs}
                    onChange={(e) =>
                      setDiseases(diseases.map((row, i) => (i === idx ? { ...row, yrs: e.target.value } : row)))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setDiseases(diseases.filter((_, i) => i !== idx))}
                    className="rounded-xl p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card space-y-4">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              Emergency Contact &amp; Address
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Contact First Name</label>
                <input className="input-field" value={form.contactFirstName} onChange={(e) => setForm({ ...form, contactFirstName: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Contact Surname</label>
                <input className="input-field" value={form.contactSurName} onChange={(e) => setForm({ ...form, contactSurName: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Relation</label>
                <input className="input-field" value={form.contactRelation} onChange={(e) => setForm({ ...form, contactRelation: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Contact Mobile</label>
                <input className="input-field" value={form.contactMobile} onChange={(e) => setForm({ ...form, contactMobile: e.target.value })} />
              </div>
              <div>
                <label className="label-text">Contact Email</label>
                <input className="input-field" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
              </div>
              <div>
                <label className="label-text">City</label>
                <input className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Building / Street</label>
                <input className="input-field" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} />
              </div>
              <div>
                <label className="label-text">State &amp; Pincode</label>
                <input className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="State" />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-7 py-3">
              <Save className="h-4 w-4" />
              {saving ? "Saving Changes..." : "Save Health Record"}
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="card space-y-4">
          <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            <Lock className="h-4 w-4 text-primary-600" />
            Change Account Password
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Current Password</label>
              <input
                type="password"
                className="input-field"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">New Password (min 6 chars)</label>
              <input
                type="password"
                className="input-field"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <button type="submit" className="btn-secondary">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </SidebarLayout>
  );
}
