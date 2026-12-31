const store = require("../services/store");
const {
  sanitizeUser,
  fullName,
  calculateAge,
  generatePrescriptionID,
  logAudit,
} = require("../utils/helpers");

async function getProfile(req, res, next) {
  try {
    const doctor = await store.doctors.findById(req.userId);
    res.json({ doctor: sanitizeUser(doctor, "doctor") });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { org, specialty, experienceYears, mobile, availability, address } = req.body;
    const updates = {};
    if (org) updates.org = org.trim();
    if (specialty) updates.specialty = specialty.trim();
    if (experienceYears !== undefined) updates.experienceYears = Number(experienceYears) || 0;
    if (mobile) updates.mobile = String(mobile).trim();
    if (availability) updates.availability = availability.trim();
    if (address && typeof address === "object") updates.address = address;

    const updated = await store.doctors.updateById(req.userId, { $set: updates });
    res.json({ message: "Doctor profile updated.", doctor: sanitizeUser(updated, "doctor") });
  } catch (err) {
    next(err);
  }
}

async function getDashboard(req, res, next) {
  try {
    const patients = await store.patients.find();
    const prescriptions = await store.prescriptions.find(
      { doctorId: req.userId },
      { sort: { createdAt: -1 } }
    );
    const appointments = await store.appointments.find(
      { doctorId: req.userId },
      { sort: { date: 1 } }
    );
    const messages = await store.messages.find(
      { recipientId: req.userId, recipientRole: "doctor" },
      { sort: { createdAt: -1 } }
    );

    res.json({
      doctor: sanitizeUser(req.user, "doctor"),
      stats: {
        totalPatients: patients.length,
        prescriptionsIssued: prescriptions.length,
        pendingAppointments: appointments.filter((a) => a.status === "pending").length,
        prescriptionRequests: appointments.filter(
          (a) => a.type === "prescription_request" && a.status === "pending"
        ).length,
        unreadMessages: messages.filter((m) => !m.read).length,
      },
      recentPrescriptions: prescriptions.slice(0, 5),
      pendingAppointments: appointments
        .filter((a) => ["pending", "confirmed"].includes(a.status))
        .slice(0, 6),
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
      ? patients.filter((p) => {
          const name = fullName(p.name).toLowerCase();
          return (
            name.includes(q) ||
            (p.healthID || "").toLowerCase().includes(q) ||
            (p.email || "").toLowerCase().includes(q) ||
            (p.mobile || "").includes(q) ||
            (p.adharCard || "").includes(q) ||
            (p.bloodGroup || "").toLowerCase() === q
          );
        })
      : patients;
    res.json({ patients: filtered.map((p) => sanitizeUser(p, "patient")) });
  } catch (err) {
    next(err);
  }
}

async function getPatientByIdOrHealthId(req, res, next) {
  try {
    const id = req.params.id;
    const patient =
      (await store.patients.findById(id)) ||
      (await store.patients.findOne({ healthID: id.toUpperCase() })) ||
      (await store.patients.findOne({ adharCard: id }));

    if (!patient) {
      return res.status(404).json({ error: "No patient found with that ID or Health ID." });
    }

    const prescriptions = await store.prescriptions.find(
      { patientId: String(patient._id) },
      { sort: { createdAt: -1 } }
    );

    res.json({
      patient: sanitizeUser(patient, "patient"),
      prescriptions,
    });
  } catch (err) {
    next(err);
  }
}

async function addPrescription(req, res, next) {
  try {
    const {
      patientId,
      patientHealthID,
      chiefComplaints = [],
      diagnosis,
      procedureConducted,
      medicines = [],
      advice,
      followUpDate,
      notes,
    } = req.body;

    let patient = null;
    if (patientId) patient = await store.patients.findById(patientId);
    if (!patient && patientHealthID) {
      patient = await store.patients.findOne({ healthID: patientHealthID.toUpperCase() });
    }
    if (!patient) {
      return res.status(404).json({ error: "Patient not found. Please select a valid patient." });
    }
    if (!diagnosis || !diagnosis.trim()) {
      return res.status(400).json({ error: "Diagnosis is required to issue a prescription." });
    }

    const cleanComplaints = Array.isArray(chiefComplaints)
      ? chiefComplaints
          .filter((c) => c && c.complaint && c.complaint.trim())
          .map((c) => ({
            complaint: c.complaint.trim(),
            duration: (c.duration || "").trim(),
            finding: (c.finding || "").trim(),
          }))
      : [];

    const cleanMedicines = Array.isArray(medicines)
      ? medicines
          .filter((m) => m && m.medicineName && m.medicineName.trim())
          .map((m) => ({
            medicineName: m.medicineName.trim(),
            type: (m.type || "Tablet").trim(),
            dosage: (m.dosage || "").trim(),
            frequency: (m.frequency || "").trim(),
            duration: (m.duration || "").trim(),
            instructions: (m.instructions || "").trim(),
          }))
      : [];

    if (cleanMedicines.length === 0) {
      return res.status(400).json({ error: "Please add at least one prescribed medicine." });
    }

    let prescriptionID = generatePrescriptionID();
    while (await store.prescriptions.findOne({ prescriptionID })) {
      prescriptionID = generatePrescriptionID();
    }

    const doctorDisplayName = `Dr. ${fullName(req.user.name)}`;
    const patientDisplayName = fullName(patient.name);

    const prescription = await store.prescriptions.create({
      prescriptionID,
      doctorId: req.userId,
      doctor: doctorDisplayName,
      doctorSpecialty: req.user.specialty || "General Medicine",
      hospital: req.user.org || "MyPHR City Hospital",
      patientId: String(patient._id),
      patientHealthID: patient.healthID,
      patientName: patientDisplayName,
      patientAge: calculateAge(patient.dob),
      patientBloodGroup: patient.bloodGroup,
      chiefComplaints: cleanComplaints,
      diagnosis: diagnosis.trim(),
      procedureConducted: (procedureConducted || "").trim(),
      medicines: cleanMedicines,
      advice: (advice || "").trim(),
      followUpDate: followUpDate || "",
      notes: (notes || "").trim(),
    });

    // Also push embedded copy into patient record to match PDF schema
    await store.patients.updateById(String(patient._id), {
      $push: { prescriptions: prescription },
    });

    await logAudit({
      actorId: req.userId,
      actorName: doctorDisplayName,
      actorRole: "doctor",
      action: "PRESCRIPTION_CREATED",
      target: `${prescriptionID} (${patient.healthID})`,
      details: `Issued prescription for ${patientDisplayName}: ${diagnosis.trim()}`,
    });

    res.status(201).json({
      message: `Prescription ${prescriptionID} issued successfully.`,
      prescription,
    });
  } catch (err) {
    next(err);
  }
}

async function getPrescriptionById(req, res, next) {
  try {
    const { id } = req.params;
    const prescription =
      (await store.prescriptions.findById(id)) ||
      (await store.prescriptions.findOne({ prescriptionID: id }));
    if (!prescription) return res.status(404).json({ error: "Prescription not found." });
    res.json({ prescription });
  } catch (err) {
    next(err);
  }
}

async function getDoctorPrescriptions(req, res, next) {
  try {
    const prescriptions = await store.prescriptions.find(
      { doctorId: req.userId },
      { sort: { createdAt: -1 } }
    );
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
}

async function getAppointments(req, res, next) {
  try {
    const appointments = await store.appointments.find(
      { doctorId: req.userId },
      { sort: { date: 1 } }
    );
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const { status, notes } = req.body;
    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Invalid appointment status." });
    }
    const appt = await store.appointments.findById(req.params.id);
    if (!appt || String(appt.doctorId) !== req.userId) {
      return res.status(404).json({ error: "Appointment not found." });
    }
    const updated = await store.appointments.updateById(req.params.id, {
      $set: { status, ...(notes !== undefined ? { notes } : {}) },
    });

    await logAudit({
      actorId: req.userId,
      actorName: `Dr. ${fullName(req.user.name)}`,
      actorRole: "doctor",
      action: "APPOINTMENT_UPDATED",
      target: appt.patientHealthID,
      details: `Appointment marked as ${status}`,
    });

    res.json({ message: `Appointment marked as ${status}.`, appointment: updated });
  } catch (err) {
    next(err);
  }
}

async function getMessages(req, res, next) {
  try {
    const sent = await store.messages.find({ senderId: req.userId, senderRole: "doctor" });
    const received = await store.messages.find({ recipientId: req.userId, recipientRole: "doctor" });
    const all = [...sent, ...received].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ messages: all });
  } catch (err) {
    next(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    const { recipientId, subject, body } = req.body;
    if (!recipientId || !subject || !body) {
      return res.status(400).json({ error: "Patient, subject, and message body are required." });
    }
    const patient = await store.patients.findById(recipientId);
    if (!patient) return res.status(404).json({ error: "Patient not found." });

    const msg = await store.messages.create({
      senderId: req.userId,
      senderRole: "doctor",
      senderName: `Dr. ${fullName(req.user.name)}`,
      recipientId: String(patient._id),
      recipientRole: "patient",
      recipientName: fullName(patient.name),
      patientHealthID: patient.healthID,
      subject: subject.trim(),
      body: body.trim(),
      read: false,
    });
    res.status(201).json({ message: "Message sent to patient.", data: msg });
  } catch (err) {
    next(err);
  }
}

async function markMessageRead(req, res, next) {
  try {
    const msg = await store.messages.findById(req.params.id);
    if (!msg || String(msg.recipientId) !== req.userId) {
      return res.status(404).json({ error: "Message not found." });
    }
    const updated = await store.messages.updateById(req.params.id, { $set: { read: true } });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  listPatients,
  getPatientByIdOrHealthId,
  addPrescription,
  getPrescriptionById,
  getDoctorPrescriptions,
  getAppointments,
  updateAppointmentStatus,
  getMessages,
  sendMessage,
  markMessageRead,
};
