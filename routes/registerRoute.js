const express = require("express");
const router = express.Router();
const { registerPatient } = require("../controllers/registerController");

router.post("/api/register/patient", registerPatient);
router.post("/register/patient", registerPatient);

module.exports = router;
