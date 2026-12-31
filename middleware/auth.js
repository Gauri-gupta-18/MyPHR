const jwt = require("jsonwebtoken");
const store = require("../services/store");

function getSecret() {
  return process.env.SECRET_KEY || "myphr_dev_jwt_secret_key_change_in_production_2026";
}

function createToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: "3d" });
}

function extractToken(req) {
  if (req.cookies && req.cookies.jwt) {
    return req.cookies.jwt;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function setAuthCookie(res, token) {
  res.cookie("jwt", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 3 * 24 * 60 * 60 * 1000,
  });
}

async function findUserByRoleAndId(role, id) {
  if (role === "patient") return store.patients.findById(id);
  if (role === "doctor") return store.doctors.findById(id);
  if (role === "admin") return store.admins.findById(id);
  return null;
}

async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please log in to continue." });
    }
    const decoded = jwt.verify(token, getSecret());
    const user = await findUserByRoleAndId(decoded.role, decoded.id);
    if (!user) {
      return res.status(401).json({ error: "Session expired or account not found. Please log in again." });
    }
    req.user = user;
    req.role = decoded.role;
    req.userId = String(user._id);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session token. Please log in again." });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.role || !allowedRoles.includes(req.role)) {
      return res.status(403).json({
        error: `Access denied. This action requires ${allowedRoles.join(" or ")} privileges.`,
      });
    }
    next();
  };
}

module.exports = {
  createToken,
  setAuthCookie,
  requireAuth,
  requireRole,
  getSecret,
};
