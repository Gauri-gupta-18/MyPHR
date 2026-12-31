const bcrypt = require("bcryptjs");
const validator = require("validator");
const store = require("../services/store");
const { getDbMode } = require("../config/db");
const { sanitizeUser, fullName, generateDoctorID, logAudit } = require("../utils/helpers");

async function getDashboard(req, res, next) {
  try {
    const [patients, doctors, prescriptions, appointments, auditLogs] = await Promise.all([
      store.patients.find(),
      store.doctors.find(),
      store.prescriptions.find({}, { sort: { createdAt: -1 } }),
      store.appointments.find({}, { sort: { createdAt: -1 } }),
      store.auditLogs.find({}, { sort: { timestamp: -1 }, limit: 15 }),
    ]);

    const bloodGroupCounts = {};
    for (const p of patients) {
      const bg = p.bloodGroup || "Unknown";
      bloodGroupCounts[bg] = (bloodGroupCounts[bg] || 0) + 1;
    }

    const diagnosisCounts = {};
    for (const rx of prescriptions) {
      const d = (rx.diagnosis || "General").trim();
      diagnosisCounts[d] = (diagnosisCounts[d] || 0) + 1;
    }

    const appointmentStatusCounts = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const a of appointments) {
      if (a.status in appointmentStatusCounts) {
        appointmentStatusCounts[a.status]++;
      }
    }

    const topDiagnoses = Object.entries(diagnosisCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    res.json({
      dbMode: getDbMode(),
      stats: {
        totalPatients: patients.length,
        totalDoctors: doctors.length,
        totalPrescriptions: prescriptions.length,
        totalAppointments: appointments.length,
        pendingAppointments: appointmentStatusCounts.pending,
      },
      bloodGroupDistribution: Object.entries(bloodGroupCounts).map(([group, count]) => ({
        group,
        count,
      })),
      topDiagnoses,
      appointmentStatusCounts,
      recentPrescriptions: prescriptions.slice(0, 5),
      recentLogs: auditLogs,
    });
  } catch (err) {
    next(err);
  }
}

async function listPatients(req, res, next) {
  try {
    const q = (req.query.q || "").trim().toLowerCase();
    const patients = await store.patients.find({}, { sort: { createdAt: -1 } });
    const filtered = q
      ? patients.filter(
          (p) =>
            fullName(p.name).toLowerCase().includes(q) ||
            (p.healthID || "").toLowerCase().includes(q) ||
            (p.email || "").toLowerCase().includes(q) ||
            (p.mobile || "").includes(q)
        )
      : patients;
    res.json({ patients: filtered.map((p) => sanitizeUser(p, "patient")) });
  } catch (err) {
    next(err);
  }
}

async function deletePatient(req, res, next) {
  try {
    const deleted = await store.patients.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Patient not found." });

    await logAudit({
      actorId: req.userId,
      actorName: req.user.name,
      actorRole: "admin",
      action: "PATIENT_DELETED",
      target: deleted.healthID,
      details: `Removed patient account: ${fullName(deleted.name)}`,
    });

    res.json({ message: `Patient ${fullName(deleted.name)} (${deleted.healthID}) removed.` });
  } catch (err) {
    next(err);
  }
}

async function listDoctors(req, res, next) {
  try {
    const q = (req.query.q || "").trim().toLowerCase();
    const doctors = await store.doctors.find({}, { sort: { createdAt: -1 } });
    const filtered = q
      ? doctors.filter(
          (d) =>
            fullName(d.name).toLowerCase().includes(q) ||
            (d.doctorID || "").toLowerCase().includes(q) ||
            (d.specialty || "").toLowerCase().includes(q) ||
            (d.email || "").toLowerCase().includes(q) ||
            (d.org || "").toLowerCase().includes(q)
        )
      : doctors;
    res.json({ doctors: filtered.map((d) => sanitizeUser(d, "doctor")) });
  } catch (err) {
    next(err);
  }
}

async function registerDoctor(req, res, next) {
  try {
    const {
      name = {},
      org,
      orgNumber,
      specialty,
      experienceYears,
      gender,
      mobile,
      email,
      bloodGroup,
      availability,
      education = [],
      address = {},
      password,
    } = req.body;

    const firstName = (name.firstName || "").trim();
    const middleName = (name.middleName || "").trim();
    const surName = (name.surName || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!firstName || !surName) {
      return res.status(400).json({ error: "Doctor's first name and surname are required." });
    }
    if (!org || !org.trim()) {
      return res.status(400).json({ error: "Hospital / organization name is required." });
    }
    if (!specialty || !specialty.trim()) {
      return res.status(400).json({ error: "Medical specialty is required." });
    }
    if (!cleanEmail || !validator.isEmail(cleanEmail)) {
      return res.status(400).json({ error: "Valid email address is required." });
    }
    if (!mobile || !/^\d{10}$/.test(String(mobile).replace(/\s+/g, ""))) {
      return res.status(400).json({ error: "Mobile number must be exactly 10 digits." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const exists = await store.doctors.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(409).json({ error: "A doctor with this email already exists." });
    }

    let doctorID = generateDoctorID();
    while (await store.doctors.findOne({ doctorID })) {
      doctorID = generateDoctorID();
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const doctor = await store.doctors.create({
      doctorID,
      name: { firstName, middleName, surName },
      org: org.trim(),
      orgNumber: (orgNumber || "").trim(),
      specialty: specialty.trim(),
      experienceYears: Number(experienceYears) || 1,
      gender: ["Male", "Female", "Other"].includes(gender) ? gender : "Other",
      mobile: String(mobile).replace(/\s+/g, ""),
      email: cleanEmail,
      bloodGroup: bloodGroup || "",
      availability: (availability || "Mon - Sat, 9:00 AM - 5:00 PM").trim(),
      education: Array.isArray(education) ? education : [],
      address: typeof address === "object" ? address : {},
      password: hashedPassword,
      role: "doctor",
    });

    await logAudit({
      actorId: req.userId,
      actorName: req.user.name,
      actorRole: "admin",
      action: "DOCTOR_REGISTERED",
      target: doctorID,
      details: `Added Dr. ${fullName(doctor.name)} (${specialty.trim()})`,
    });

    res.status(201).json({
      message: `Dr. ${fullName(doctor.name)} registered successfully (${doctorID}).`,
      doctor: sanitizeUser(doctor, "doctor"),
    });
  } catch (err) {
    next(err);
  }
}

async function deleteDoctor(req, res, next) {
  try {
    const deleted = await store.doctors.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Doctor not found." });

    await logAudit({
      actorId: req.userId,
      actorName: req.user.name,
      actorRole: "admin",
      action: "DOCTOR_DELETED",
      target: deleted.doctorID || deleted.email,
      details: `Removed Dr. ${fullName(deleted.name)}`,
    });

    res.json({ message: `Dr. ${fullName(deleted.name)} removed from system.` });
  } catch (err) {
    next(err);
  }
}

async function listPrescriptions(req, res, next) {
  try {
    const prescriptions = await store.prescriptions.find({}, { sort: { createdAt: -1 } });
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
}

async function listAppointments(req, res, next) {
  try {
    const appointments = await store.appointments.find({}, { sort: { createdAt: -1 } });
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const logs = await store.auditLogs.find({}, { sort: { timestamp: -1 }, limit: 100 });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  listPatients,
  deletePatient,
  listDoctors,
  registerDoctor,
  deleteDoctor,
  listPrescriptions,
  listAppointments,
  getAuditLogs,
};
