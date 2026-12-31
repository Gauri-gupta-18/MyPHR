const express = require("express");
const router = express.Router();
const { logout } = require("../controllers/authController");

router.post("/api/logout", logout);
router.get("/api/logout", logout);
router.get("/logout", logout);

module.exports = router;
