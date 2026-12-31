const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const {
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
} = require("../controllers/patientController");

router.use("/api/patient", requireAuth, requireRole("patient"));

router.get("/api/patient/dashboard", getDashboard);
router.get("/api/patient/profile", getProfile);
router.put("/api/patient/profile", updateProfile);
router.get("/api/patient/prescriptions", getPrescriptions);
router.get("/api/patient/prescriptions/:id", getPrescriptionById);
router.get("/api/patient/doctors", listDoctors);
router.get("/api/patient/appointments", getAppointments);
router.post("/api/patient/appointments", createAppointment);
router.patch("/api/patient/appointments/:id/cancel", cancelAppointment);
router.get("/api/patient/messages", getMessages);
router.post("/api/patient/messages", sendMessage);
router.patch("/api/patient/messages/:id/read", markMessageRead);

module.exports = router;
