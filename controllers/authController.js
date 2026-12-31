const bcrypt = require("bcryptjs");
const store = require("../services/store");
const { createToken, setAuthCookie } = require("../middleware/auth");
const { sanitizeUser, fullName, logAudit } = require("../utils/helpers");

async function login(req, res, next) {
  try {
    const { role, email, healthID, identifier, password } = req.body;
    const loginId = (identifier || email || healthID || "").trim();

    if (!loginId || !password) {
      return res.status(400).json({ error: "Please enter both your email/Health ID and password." });
    }

    const targetRole = (role || "patient").toLowerCase();
    let user = null;

    if (targetRole === "patient") {
      user =
        (await store.patients.findOne({ healthID: loginId.toUpperCase() })) ||
        (await store.patients.findOne({ email: loginId.toLowerCase() })) ||
        (await store.patients.findOne({ adharCard: loginId }));
    } else if (targetRole === "doctor") {
      user =
        (await store.doctors.findOne({ email: loginId.toLowerCase() })) ||
        (await store.doctors.findOne({ doctorID: loginId.toUpperCase() }));
    } else if (targetRole === "admin") {
      user = await store.admins.findOne({ email: loginId.toLowerCase() });
    } else {
      return res.status(400).json({ error: "Invalid user role selected." });
    }

    if (!user) {
      return res.status(401).json({
        error:
          targetRole === "patient"
            ? "No patient account found with that Health ID, Email, or Aadhaar number."
            : `No ${targetRole} account found with that email or ID.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect password. Please double-check and try again." });
    }

    const token = createToken({ id: String(user._id), role: targetRole });
    setAuthCookie(res, token);

    await logAudit({
      actorId: String(user._id),
      actorName: targetRole === "admin" ? user.name : fullName(user.name),
      actorRole: targetRole,
      action: "LOGIN",
      target: targetRole === "patient" ? user.healthID : user.email,
      details: `${targetRole} signed in successfully`,
    });

    res.json({
      message: "Login successful.",
      token,
      user: sanitizeUser(user, targetRole),
    });
  } catch (err) {
    next(err);
  }
}

async function getCurrentUser(req, res) {
  res.json({
    user: sanitizeUser(req.user, req.role),
    role: req.role,
  });
}

async function logout(req, res) {
  res.clearCookie("jwt", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ message: "Logged out successfully." });
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current password and new password are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long." });
    }

    const isMatch = await bcrypt.compare(currentPassword, req.user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const collection =
      req.role === "patient" ? store.patients : req.role === "doctor" ? store.doctors : store.admins;
    await collection.updateById(req.userId, { $set: { password: hashedPassword } });

    await logAudit({
      actorId: req.userId,
      actorName: req.role === "admin" ? req.user.name : fullName(req.user.name),
      actorRole: req.role,
      action: "PASSWORD_CHANGE",
      target: req.user.email || req.user.healthID,
      details: "User updated their account password",
    });

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, getCurrentUser, logout, changePassword };
