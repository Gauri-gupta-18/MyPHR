import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import api from "../../api/client";
import SidebarLayout from "../../components/SidebarLayout";
import PrescriptionView from "../../components/PrescriptionView";
import LoadingSpinner from "../../components/LoadingSpinner";
import { PATIENT_NAV } from "./patientNav";
import { DOCTOR_NAV } from "../doctor/doctorNav";
import { useAuth } from "../../context/AuthContext";

export default function PrescriptionDetailPage() {
  const { id } = useParams();
  const { role } = useAuth();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const endpoint =
      role === "doctor" ? `/doctor/prescriptions/${id}` : `/patient/prescriptions/${id}`;
    api
      .get(endpoint)
      .then((res) => setPrescription(res.data.prescription))
      .catch((err) => setError(err.friendlyMessage))
      .finally(() => setLoading(false));
  }, [id, role]);

  const backTo = role === "doctor" ? "/doctor/patients" : "/patient/records";
  const nav = role === "doctor" ? DOCTOR_NAV : PATIENT_NAV;

  return (
    <SidebarLayout
      navItems={nav}
      title="Prescription Details"
      subtitle={prescription?.prescriptionID || "Detailed digital prescription record"}
    >
      <div className="no-print mb-5">
        <Link to={backTo} className="btn-secondary px-3.5 py-2 text-xs">
          <ArrowLeft className="h-4 w-4" />
          Back to Records
        </Link>
      </div>

      {loading && <LoadingSpinner label="Loading prescription..." />}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}
      {prescription && <PrescriptionView prescription={prescription} />}
    </SidebarLayout>
  );
}
