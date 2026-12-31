const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const {
  getDashboard,
  listPatients,
  deletePatient,
  listDoctors,
  registerDoctor,
  deleteDoctor,
  listPrescriptions,
  listAppointments,
  getAuditLogs,
} = require("../controllers/adminController");

router.use("/api/admin", requireAuth, requireRole("admin"));

router.get("/api/admin/dashboard", getDashboard);
router.get("/api/admin/patients", listPatients);
router.delete("/api/admin/patients/:id", deletePatient);
router.get("/api/admin/doctors", listDoctors);
router.post("/api/admin/doctors", registerDoctor);
router.delete("/api/admin/doctors/:id", deleteDoctor);
router.get("/api/admin/prescriptions", listPrescriptions);
router.get("/api/admin/appointments", listAppointments);
router.get("/api/admin/logs", getAuditLogs);

module.exports = router;
