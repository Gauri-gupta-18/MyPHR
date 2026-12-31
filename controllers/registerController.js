const bcrypt = require("bcryptjs");
const validator = require("validator");
const store = require("../services/store");
const { createToken, setAuthCookie } = require("../middleware/auth");
const { generateHealthID, sanitizeUser, fullName, logAudit } = require("../utils/helpers");

async function registerPatient(req, res, next) {
  try {
    const {
      name = {},
      dob,
      gender,
      mobile,
      email,
      adharCard,
      bloodGroup,
      weight,
      height,
      allergies,
      address = {},
      diseases = [],
      contactPerson = {},
      password,
    } = req.body;

    const firstName = (name.firstName || req.body.firstName || "").trim();
    const middleName = (name.middleName || req.body.middleName || "").trim();
    const surName = (name.surName || req.body.surName || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanMobile = (mobile || "").replace(/\s+/g, "");
    const cleanAadhaar = (adharCard || "").replace(/\s+/g, "");

    if (!firstName || !surName) {
      return res.status(400).json({ error: "First name and surname are required." });
    }
    if (!dob || isNaN(Date.parse(dob))) {
      return res.status(400).json({ error: "Please provide a valid date of birth." });
    }
    if (!cleanEmail || !validator.isEmail(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (!/^\d{10}$/.test(cleanMobile)) {
      return res.status(400).json({ error: "Mobile number must be exactly 10 digits." });
    }
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      return res.status(400).json({ error: "Aadhaar card number must be exactly 12 digits." });
    }
    if (!bloodGroup) {
      return res.status(400).json({ error: "Please select a blood group." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const existingEmail = await store.patients.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({ error: "A patient account with this email already exists." });
    }
    const existingAadhaar = await store.patients.findOne({ adharCard: cleanAadhaar });
    if (existingAadhaar) {
      return res.status(409).json({ error: "A patient account with this Aadhaar number already exists." });
    }

    let healthID = generateHealthID();
    while (await store.patients.findOne({ healthID })) {
      healthID = generateHealthID();
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const cleanedDiseases = Array.isArray(diseases)
      ? diseases
          .filter((d) => d && d.disease && d.disease.trim())
          .map((d) => ({ disease: d.disease.trim(), yrs: (d.yrs || "").toString().trim() }))
      : [];

    const patient = await store.patients.create({
      healthID,
      name: { firstName, middleName, surName },
      dob: new Date(dob).toISOString(),
      gender: ["Male", "Female", "Other"].includes(gender) ? gender : "Other",
      mobile: cleanMobile,
      email: cleanEmail,
      adharCard: cleanAadhaar,
      bloodGroup,
      weight: weight || "",
      height: height || "",
      allergies: allergies || "",
      address: {
        building: (address.building || "").trim(),
        city: (address.city || "").trim(),
        taluka: (address.taluka || "").trim(),
        district: (address.district || "").trim(),
        state: (address.state || "").trim(),
        pincode: (address.pincode || "").trim(),
      },
      diseases: cleanedDiseases,
      contactPerson: {
        name: {
          firstName: (contactPerson.name?.firstName || contactPerson.firstName || "").trim(),
          surName: (contactPerson.name?.surName || contactPerson.surName || "").trim(),
        },
        mobile: (contactPerson.mobile || "").trim(),
        email: (contactPerson.email || "").trim(),
        relation: (contactPerson.relation || "").trim(),
        address: (contactPerson.address || "").trim(),
      },
      password: hashedPassword,
      role: "patient",
      prescriptions: [],
    });

    const token = createToken({ id: String(patient._id), role: "patient" });
    setAuthCookie(res, token);

    await logAudit({
      actorId: String(patient._id),
      actorName: fullName(patient.name),
      actorRole: "patient",
      action: "PATIENT_REGISTERED",
      target: healthID,
      details: `New patient registered with Health ID ${healthID}`,
    });

    res.status(201).json({
      message: `Registration successful! Your unique Health ID is ${healthID}.`,
      healthID,
      token,
      user: sanitizeUser(patient, "patient"),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { registerPatient };
