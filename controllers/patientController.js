const store = require("../services/store");
const { sanitizeUser, fullName, logAudit } = require("../utils/helpers");

async function getProfile(req, res, next) {
  try {
    const patient = await store.patients.findById(req.userId);
    if (!patient) return res.status(404).json({ error: "Patient record not found." });
    res.json({ patient: sanitizeUser(patient, "patient") });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const {
      name,
      dob,
      gender,
      mobile,
      bloodGroup,
      weight,
      height,
      allergies,
      address,
      diseases,
      contactPerson,
    } = req.body;

    if (mobile && !/^\d{10}$/.test(String(mobile).replace(/\s+/g, ""))) {
      return res.status(400).json({ error: "Mobile number must be exactly 10 digits." });
    }

    const updates = {};
    if (name && name.firstName && name.surName) {
      updates.name = {
        firstName: name.firstName.trim(),
        middleName: (name.middleName || "").trim(),
        surName: name.surName.trim(),
      };
    }
    if (dob && !isNaN(Date.parse(dob))) updates.dob = new Date(dob).toISOString();
    if (gender && ["Male", "Female", "Other"].includes(gender)) updates.gender = gender;
    if (mobile) updates.mobile = String(mobile).replace(/\s+/g, "");
    if (bloodGroup) updates.bloodGroup = bloodGroup;
    if (weight !== undefined) updates.weight = String(weight);
    if (height !== undefined) updates.height = String(height);
    if (allergies !== undefined) updates.allergies = String(allergies);
    if (address && typeof address === "object") {
      updates.address = {
        building: (address.building || "").trim(),
        city: (address.city || "").trim(),
        taluka: (address.taluka || "").trim(),
        district: (address.district || "").trim(),
        state: (address.state || "").trim(),
        pincode: (address.pincode || "").trim(),
      };
    }
    if (Array.isArray(diseases)) {
      updates.diseases = diseases
        .filter((d) => d && d.disease && d.disease.trim())
        .map((d) => ({ disease: d.disease.trim(), yrs: String(d.yrs || "").trim() }));
    }
    if (contactPerson && typeof contactPerson === "object") {
      updates.contactPerson = {
        name: {
          firstName: (contactPerson.name?.firstName || "").trim(),
          surName: (contactPerson.name?.surName || "").trim(),
        },
        mobile: (contactPerson.mobile || "").trim(),
        email: (contactPerson.email || "").trim(),
        relation: (contactPerson.relation || "").trim(),
        address: (contactPerson.address || "").trim(),
      };
    }

    const updated = await store.patients.updateById(req.userId, { $set: updates });

    await logAudit({
      actorId: req.userId,
      actorName: fullName(updated.name),
      actorRole: "patient",
      action: "PROFILE_UPDATED",
      target: updated.healthID,
      details: "Patient updated personal and medical health information",
    });

    res.json({
      message: "Your health record has been updated successfully.",
      patient: sanitizeUser(updated, "patient"),
    });
  } catch (err) {
    next(err);
  }
}

async function getDashboard(req, res, next) {
  try {
    const patient = await store.patients.findById(req.userId);
    const prescriptions = await store.prescriptions.find(
      { patientId: req.userId },
      { sort: { createdAt: -1 } }
    );
    const appointments = await store.appointments.find(
      { patientId: req.userId },
      { sort: { date: 1 } }
    );
    const messages = await store.messages.find(
      { recipientId: req.userId, recipientRole: "patient" },
      { sort: { createdAt: -1 } }
    );
    const unreadMessages = messages.filter((m) => !m.read).length;

    res.json({
      patient: sanitizeUser(patient, "patient"),
      stats: {
        totalPrescriptions: prescriptions.length,
        upcomingAppointments: appointments.filter((a) =>
          ["pending", "confirmed"].includes(a.status)
        ).length,
        chronicConditions: (patient.diseases || []).length,
        unreadMessages,
      },
      recentPrescriptions: prescriptions.slice(0, 5),
      upcomingAppointments: appointments
        .filter((a) => ["pending", "confirmed"].includes(a.status))
        .slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
}

async function getPrescriptions(req, res, next) {
  try {
    const prescriptions = await store.prescriptions.find(
      { patientId: req.userId },
      { sort: { createdAt: -1 } }
    );
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
}

async function getPrescriptionById(req, res, next) {
  try {
    const { id } = req.params;
    let prescription =
      (await store.prescriptions.findById(id)) ||
      (await store.prescriptions.findOne({ prescriptionID: id }));

    if (!prescription) {
      return res.status(404).json({ error: "Prescription not found." });
    }
    if (String(prescription.patientId) !== String(req.userId)) {
      return res.status(403).json({ error: "You are not authorized to view this prescription." });
    }
    res.json({ prescription });
  } catch (err) {
    next(err);
  }
}

async function listDoctors(req, res, next) {
  try {
    const doctors = await store.doctors.find({}, { sort: { createdAt: -1 } });
    res.json({ doctors: doctors.map((d) => sanitizeUser(d, "doctor")) });
  } catch (err) {
    next(err);
  }
}

async function getAppointments(req, res, next) {
  try {
    const appointments = await store.appointments.find(
      { patientId: req.userId },
      { sort: { createdAt: -1 } }
    );
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, type, reason } = req.body;
    if (!doctorId || !date || !timeSlot || !reason) {
      return res.status(400).json({ error: "Please fill in doctor, date, time slot, and reason." });
    }
    const doctor = await store.doctors.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: "Selected doctor not found." });
    }
    const appt = await store.appointments.create({
      patientId: req.userId,
      patientHealthID: req.user.healthID,
      patientName: fullName(req.user.name),
      doctorId: String(doctor._id),
      doctorName: `Dr. ${fullName(doctor.name)}`,
      doctorSpecialty: doctor.specialty || "General Medicine",
      date,
      timeSlot,
      type: ["consultation", "prescription_request", "follow_up"].includes(type)
        ? type
        : "consultation",
      reason: reason.trim(),
      status: "pending",
      notes: "",
    });

    await logAudit({
      actorId: req.userId,
      actorName: fullName(req.user.name),
      actorRole: "patient",
      action: type === "prescription_request" ? "PRESCRIPTION_REQUESTED" : "APPOINTMENT_BOOKED",
      target: `Dr. ${fullName(doctor.name)}`,
      details: `${date} at ${timeSlot} — ${reason.trim()}`,
    });

    res.status(201).json({
      message:
        type === "prescription_request"
          ? "Prescription renewal request sent to the doctor."
          : "Appointment request submitted successfully.",
      appointment: appt,
    });
  } catch (err) {
    next(err);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appt = await store.appointments.findById(req.params.id);
    if (!appt || String(appt.patientId) !== req.userId) {
      return res.status(404).json({ error: "Appointment not found." });
    }
    const updated = await store.appointments.updateById(req.params.id, {
      $set: { status: "cancelled" },
    });
    res.json({ message: "Appointment cancelled.", appointment: updated });
  } catch (err) {
    next(err);
  }
}

async function getMessages(req, res, next) {
  try {
    const sent = await store.messages.find({ senderId: req.userId, senderRole: "patient" });
    const received = await store.messages.find({ recipientId: req.userId, recipientRole: "patient" });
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
      return res.status(400).json({ error: "Recipient, subject, and message body are required." });
    }
    const doctor = await store.doctors.findById(recipientId);
    if (!doctor) return res.status(404).json({ error: "Doctor not found." });

    const msg = await store.messages.create({
      senderId: req.userId,
      senderRole: "patient",
      senderName: fullName(req.user.name),
      recipientId: String(doctor._id),
      recipientRole: "doctor",
      recipientName: `Dr. ${fullName(doctor.name)}`,
      patientHealthID: req.user.healthID,
      subject: subject.trim(),
      body: body.trim(),
      read: false,
    });
    res.status(201).json({ message: "Message sent to doctor.", data: msg });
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
  getPrescriptions,
  getPrescriptionById,
  listDoctors,
  getAppointments,
  createAppointment,
  cancelAppointment,
  getMessages,
  sendMessage,
  markMessageRead,
};
