const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const {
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
} = require("../controllers/doctorController");

router.use("/api/doctor", requireAuth, requireRole("doctor"));

router.get("/api/doctor/dashboard", getDashboard);
router.get("/api/doctor/profile", getProfile);
router.put("/api/doctor/profile", updateProfile);
router.get("/api/doctor/patients", listPatients);
router.get("/api/doctor/patients/:id", getPatientByIdOrHealthId);
router.get("/api/doctor/prescriptions", getDoctorPrescriptions);
router.post("/api/doctor/prescriptions", addPrescription);
router.get("/api/doctor/prescriptions/:id", getPrescriptionById);
router.get("/api/doctor/appointments", getAppointments);
router.patch("/api/doctor/appointments/:id", updateAppointmentStatus);
router.get("/api/doctor/messages", getMessages);
router.post("/api/doctor/messages", sendMessage);
router.patch("/api/doctor/messages/:id/read", markMessageRead);

module.exports = router;
