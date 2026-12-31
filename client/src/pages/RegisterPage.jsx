import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  UserPlus,
  ArrowRight,
  Copy,
} from "lucide-react";
import PublicNavbar from "../components/PublicNavbar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function RegisterPage() {
  const { registerPatient } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    surName: "",
    dob: "",
    gender: "Male",
    mobile: "",
    email: "",
    adharCard: "",
    bloodGroup: "O+",
    weight: "",
    height: "",
    allergies: "",
    building: "",
    city: "",
    taluka: "",
    district: "",
    state: "",
    pincode: "",
    contactFirstName: "",
    contactSurName: "",
    contactMobile: "",
    contactEmail: "",
    contactRelation: "",
    contactAddress: "",
    password: "",
    confirmPassword: "",
  });

  const [diseases, setDiseases] = useState([{ disease: "", yrs: "" }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDiseaseChange = (index, field, value) => {
    setDiseases((prev) => prev.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
  };

  const addDiseaseRow = () => setDiseases((prev) => [...prev, { disease: "", yrs: "" }]);
  const removeDiseaseRow = (index) =>
    setDiseases((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.firstName.trim() || !form.surName.trim()) {
      return setError("First name and surname are required.");
    }
    if (!form.dob) return setError("Please select your date of birth.");
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      return setError("Mobile number must be exactly 10 digits.");
    }
    if (!/^\d{12}$/.test(form.adharCard.trim())) {
      return setError("Aadhaar card number must be exactly 12 digits.");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters long.");
    }
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setSubmitting(true);
    try {
      const payload = {
        name: {
          firstName: form.firstName.trim(),
          middleName: form.middleName.trim(),
          surName: form.surName.trim(),
        },
        dob: form.dob,
        gender: form.gender,
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        adharCard: form.adharCard.trim(),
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
          name: {
            firstName: form.contactFirstName,
            surName: form.contactSurName,
          },
          mobile: form.contactMobile,
          email: form.contactEmail,
          relation: form.contactRelation,
          address: form.contactAddress,
        },
        password: form.password,
      };
      const data = await registerPatient(payload);
      setSuccessData(data);
      toast.success("Registration complete! Your Health ID has been created.");
    } catch (err) {
      setError(err.friendlyMessage || "Registration failed. Please check the form.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="mx-auto max-w-lg px-4 py-16">
          <div className="card p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
              Registration Successful!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Welcome to MyPHR, <strong>{successData.user.fullName}</strong>. Save your unique Health
              ID below for quick login and clinic visits.
            </p>
            <div className="mt-6 rounded-2xl border border-primary-200 bg-primary-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                Your Unique Health ID
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-extrabold text-navy-900">
                  {successData.healthID}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(successData.healthID);
                    toast.info("Health ID copied to clipboard.");
                  }}
                  className="rounded-lg p-1.5 text-primary-700 hover:bg-primary-100"
                  title="Copy Health ID"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>
            <button
              onClick={() => navigate("/patient/dashboard")}
              className="btn-primary mt-6 w-full py-3"
            >
              Open My Patient Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700 ring-1 ring-inset ring-primary-200">
            <UserPlus className="h-3.5 w-3.5" />
            New Patient Registration
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Create Your Digital Health Record
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Fill out your personal details, medical history, and emergency contact information.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="card space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              1. Personal Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">First Name *</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="label-text">Middle Name</label>
                <input name="middleName" value={form.middleName} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Surname *</label>
                <input name="surName" value={form.surName} onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Date of Birth *</label>
                <input type="date" name="dob" value={form.dob} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="label-text">Gender *</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="label-text">Blood Group *</label>
                <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field">
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Mobile Number (10 digits) *</label>
                <input name="mobile" maxLength={10} value={form.mobile} onChange={handleChange} placeholder="9876543210" className="input-field" required />
              </div>
              <div>
                <label className="label-text">Email Address *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className="input-field" required />
              </div>
              <div>
                <label className="label-text">Aadhaar Number (12 digits) *</label>
                <input name="adharCard" maxLength={12} value={form.adharCard} onChange={handleChange} placeholder="123456789012" className="input-field" required />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="card space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              2. Residential Address
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label-text">Building / Street</label>
                <input name="building" value={form.building} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">City / Village</label>
                <input name="city" value={form.city} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Taluka / Tehsil</label>
                <input name="taluka" value={form.taluka} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">District</label>
                <input name="district" value={form.district} onChange={handleChange} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">State</label>
                  <input name="state" value={form.state} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="label-text">Pincode</label>
                  <input name="pincode" maxLength={6} value={form.pincode} onChange={handleChange} className="input-field" />
                </div>
              </div>
            </div>
          </div>

          {/* Medical History */}
          <div className="card space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">3. Medical History &amp; Vitals</h2>
              <button type="button" onClick={addDiseaseRow} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Add Condition
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Weight (kg)</label>
                <input name="weight" value={form.weight} onChange={handleChange} placeholder="e.g. 68" className="input-field" />
              </div>
              <div>
                <label className="label-text">Height (cm)</label>
                <input name="height" value={form.height} onChange={handleChange} placeholder="e.g. 172" className="input-field" />
              </div>
              <div>
                <label className="label-text">Known Allergies</label>
                <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Dust" className="input-field" />
              </div>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Existing Diseases / Chronic Conditions (optional)
              </p>
              {diseases.map((d, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    value={d.disease}
                    onChange={(e) => handleDiseaseChange(idx, "disease", e.target.value)}
                    placeholder="Condition name (e.g. Asthma, Diabetes)"
                    className="input-field flex-1"
                  />
                  <input
                    value={d.yrs}
                    onChange={(e) => handleDiseaseChange(idx, "yrs", e.target.value)}
                    placeholder="Years"
                    className="input-field w-28"
                  />
                  {diseases.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDiseaseRow(idx)}
                      className="rounded-xl p-2 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="card space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              4. Emergency Contact Person
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">First Name</label>
                <input name="contactFirstName" value={form.contactFirstName} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Surname</label>
                <input name="contactSurName" value={form.contactSurName} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Relationship</label>
                <input name="contactRelation" value={form.contactRelation} onChange={handleChange} placeholder="e.g. Spouse, Parent" className="input-field" />
              </div>
              <div>
                <label className="label-text">Contact Mobile</label>
                <input name="contactMobile" maxLength={10} value={form.contactMobile} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Contact Email</label>
                <input name="contactEmail" value={form.contactEmail} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Contact Address</label>
                <input name="contactAddress" value={form.contactAddress} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="card space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
              5. Account Password
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Password (min 6 characters) *</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="label-text">Confirm Password *</label>
                <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} className="input-field" required />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-slate-600">
              Already have a Health ID?{" "}
              <Link to="/login" className="font-bold text-primary-600 hover:underline">
                Sign in here
              </Link>
            </p>
            <button type="submit" disabled={submitting} className="btn-primary w-full px-8 py-3 sm:w-auto">
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating Health Record..." : "Complete Registration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
