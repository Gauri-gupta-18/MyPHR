const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    doctorID: { type: String, required: true, unique: true },
    name: {
      firstName: { type: String, required: true, trim: true },
      middleName: { type: String, default: "", trim: true },
      surName: { type: String, required: true, trim: true },
    },
    org: { type: String, required: true, trim: true },
    orgNumber: { type: String, default: "" },
    specialty: { type: String, required: true, trim: true },
    experienceYears: { type: Number, default: 5 },
    dob: { type: Date },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Other" },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    adharCard: { type: String, default: "" },
    bloodGroup: { type: String, default: "" },
    education: [
      {
        degree: { type: String, required: true },
        institution: { type: String, default: "" },
        year: { type: String, default: "" },
      },
    ],
    address: {
      building: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      pincode: { type: String, default: "" },
    },
    availability: { type: String, default: "Mon - Sat, 9:00 AM - 5:00 PM" },
    password: { type: String, required: true },
    role: { type: String, default: "doctor" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
