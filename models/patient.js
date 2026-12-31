const mongoose = require("mongoose");
const { prescriptionSchema } = require("./prescription");

const patientSchema = new mongoose.Schema(
  {
    healthID: { type: String, required: true, unique: true },
    name: {
      firstName: { type: String, required: true, trim: true },
      middleName: { type: String, default: "", trim: true },
      surName: { type: String, required: true, trim: true },
    },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Other" },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    adharCard: { type: String, required: true, unique: true, trim: true },
    bloodGroup: { type: String, required: true, trim: true },
    weight: { type: String, default: "" },
    height: { type: String, default: "" },
    allergies: { type: String, default: "" },
    address: {
      building: { type: String, default: "" },
      city: { type: String, default: "" },
      taluka: { type: String, default: "" },
      district: { type: String, default: "" },
      state: { type: String, default: "" },
      pincode: { type: String, default: "" },
    },
    diseases: [
      {
        disease: { type: String, required: true },
        yrs: { type: String, default: "" },
      },
    ],
    contactPerson: {
      name: {
        firstName: { type: String, default: "" },
        surName: { type: String, default: "" },
      },
      mobile: { type: String, default: "" },
      email: { type: String, default: "" },
      relation: { type: String, default: "" },
      address: { type: String, default: "" },
    },
    password: { type: String, required: true },
    role: { type: String, default: "patient" },
    prescriptions: [prescriptionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);
