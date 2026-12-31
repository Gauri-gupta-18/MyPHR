import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ClipboardPlus, Plus, Trash2 } from "lucide-react";
import api from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import { useToast } from "../../context/ToastContext";
import { DOCTOR_NAV } from "./doctorNav";

export default function DoctorAddPrescription() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState(searchParams.get("patientId") || "");
  const [diagnosis, setDiagnosis] = useState("");
  const [procedureConducted, setProcedureConducted] = useState("");
  const [advice, setAdvice] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");
  const [complaints, setComplaints] = useState([{ complaint: "", duration: "", finding: "" }]);
  const [medicines, setMedicines] = useState([
    {
      medicineName: "",
      type: "Tablet",
      dosage: "",
      frequency: "1 - 0 - 1",
      duration: "5 days",
      instructions: "After food",
    },
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/doctor/patients").then((res) => {
      const list = res.data.patients || [];
      setPatients(list);
      if (!patientId && list.length > 0) setPatientId(list[0]._id);
    });
  }, [patientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/doctor/prescriptions", {
        patientId,
        chiefComplaints: complaints.filter((c) => c.complaint.trim()),
        diagnosis,
        procedureConducted,
        medicines: medicines.filter((m) => m.medicineName.trim()),
        advice,
        followUpDate,
        notes,
      });
      toast.success(data.message);
      navigate(`/doctor/prescriptions/${data.prescription._id}`);
    } catch (err) {
      toast.error(err.friendlyMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SidebarLayout
      navItems={DOCTOR_NAV}
      title="Issue Digital Prescription"
      subtitle="Create a structured, printable prescription linked to the patient's Health ID"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4">
          <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            1. Patient &amp; Diagnosis
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="label-text">Select Patient *</label>
              <select
                className="input-field"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                required
              >
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.fullName} ({p.healthID}) — {p.bloodGroup}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Primary Diagnosis *</label>
              <input
                className="input-field"
                placeholder="e.g. Acute Viral Pharyngitis"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Tests / Procedure Conducted</label>
              <input
                className="input-field"
                placeholder="e.g. CBC, Throat Swab, Blood Pressure Check"
                value={procedureConducted}
                onChange={(e) => setProcedureConducted(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Chief Complaints */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">2. Health Complaints &amp; Findings</h2>
            <button
              type="button"
              onClick={() => setComplaints([...complaints, { complaint: "", duration: "", finding: "" }])}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Complaint
            </button>
          </div>
          {complaints.map((c, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                className="input-field sm:col-span-5"
                placeholder="Complaint / Symptom"
                value={c.complaint}
                onChange={(e) =>
                  setComplaints(complaints.map((r, i) => (i === idx ? { ...r, complaint: e.target.value } : r)))
                }
              />
              <input
                className="input-field sm:col-span-3"
                placeholder="Duration (e.g. 3 days)"
                value={c.duration}
                onChange={(e) =>
                  setComplaints(complaints.map((r, i) => (i === idx ? { ...r, duration: e.target.value } : r)))
                }
              />
              <input
                className="input-field sm:col-span-3"
                placeholder="Clinical Finding"
                value={c.finding}
                onChange={(e) =>
                  setComplaints(complaints.map((r, i) => (i === idx ? { ...r, finding: e.target.value } : r)))
                }
              />
              <button
                type="button"
                onClick={() => setComplaints(complaints.filter((_, i) => i !== idx))}
                className="flex items-center justify-center rounded-xl p-2 text-rose-500 hover:bg-rose-50 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Medicines */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">3. Prescribed Medicines *</h2>
            <button
              type="button"
              onClick={() =>
                setMedicines([
                  ...medicines,
                  {
                    medicineName: "",
                    type: "Tablet",
                    dosage: "",
                    frequency: "1 - 0 - 1",
                    duration: "5 days",
                    instructions: "After food",
                  },
                ])
              }
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Medicine
            </button>
          </div>
          <div className="space-y-4">
            {medicines.map((m, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-6"
              >
                <input
                  className="input-field sm:col-span-2"
                  placeholder="Medicine Name *"
                  value={m.medicineName}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, medicineName: e.target.value } : r)))
                  }
                  required
                />
                <select
                  className="input-field"
                  value={m.type}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, type: e.target.value } : r)))
                  }
                >
                  <option>Tablet</option>
                  <option>Capsule</option>
                  <option>Syrup</option>
                  <option>Inhaler</option>
                  <option>Injection</option>
                  <option>Ointment</option>
                  <option>Drops</option>
                  <option>Therapy</option>
                </select>
                <input
                  className="input-field"
                  placeholder="Dosage (500mg)"
                  value={m.dosage}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, dosage: e.target.value } : r)))
                  }
                />
                <input
                  className="input-field"
                  placeholder="Freq (1-0-1)"
                  value={m.frequency}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, frequency: e.target.value } : r)))
                  }
                />
                <input
                  className="input-field"
                  placeholder="Duration (5 days)"
                  value={m.duration}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, duration: e.target.value } : r)))
                  }
                />
                <input
                  className="input-field sm:col-span-5"
                  placeholder="Instructions (e.g. Take after meals with warm water)"
                  value={m.instructions}
                  onChange={(e) =>
                    setMedicines(medicines.map((r, i) => (i === idx ? { ...r, instructions: e.target.value } : r)))
                  }
                />
                {medicines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMedicines(medicines.filter((_, i) => i !== idx))}
                    className="btn-secondary text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Advice */}
        <div className="card space-y-4">
          <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            4. Doctor&apos;s Advice &amp; Follow-Up
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="label-text">Advice / Precautions</label>
              <textarea
                rows={3}
                className="input-field"
                placeholder="Rest, hydration, diet guidance, warning signs..."
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
              />
            </div>
            <div>
              <label className="label-text">Follow-up Date</label>
              <input
                type="date"
                className="input-field"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
              <label className="label-text mt-3">Internal Clinical Notes</label>
              <input
                className="input-field"
                placeholder="Optional note"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={submitting} className="btn-primary px-8 py-3">
            <ClipboardPlus className="h-4 w-4" />
            {submitting ? "Issuing Prescription..." : "Save & Issue Prescription"}
          </button>
        </div>
      </form>
    </SidebarLayout>
  );
}
