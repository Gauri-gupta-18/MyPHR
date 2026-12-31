const express = require("express");
const router = express.Router();
const { login, getCurrentUser, changePassword } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

router.post("/api/auth/login", login);
router.post("/login", login);
router.get("/api/auth/me", requireAuth, getCurrentUser);
router.put("/api/auth/password", requireAuth, changePassword);

module.exports = router;
