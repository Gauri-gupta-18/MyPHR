const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    prescriptionID: { type: String, required: true, unique: true },
    doctorId: { type: String, required: true },
    doctor: { type: String, required: true },
    doctorSpecialty: { type: String, default: "General Medicine" },
    hospital: { type: String, default: "MyPHR City Hospital" },
    patientId: { type: String, required: true },
    patientHealthID: { type: String, required: true },
    patientName: { type: String, required: true },
    patientAge: { type: Number, default: 0 },
    patientBloodGroup: { type: String, default: "" },
    chiefComplaints: [
      {
        complaint: { type: String, required: true },
        duration: { type: String, default: "" },
        finding: { type: String, default: "" },
      },
    ],
    diagnosis: { type: String, required: true },
    procedureConducted: { type: String, default: "" },
    medicines: [
      {
        medicineName: { type: String, required: true },
        type: { type: String, default: "Tablet" },
        dosage: { type: String, default: "" },
        frequency: { type: String, default: "" },
        duration: { type: String, default: "" },
        instructions: { type: String, default: "" },
      },
    ],
    advice: { type: String, default: "" },
    followUpDate: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const Prescription = mongoose.model("Prescription", prescriptionSchema);

module.exports = Prescription;
module.exports.prescriptionSchema = prescriptionSchema;
