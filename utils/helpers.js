const store = require("../services/store");

function fullName(nameObj) {
  if (!nameObj) return "Unknown";
  if (typeof nameObj === "string") return nameObj;
  return [nameObj.firstName, nameObj.middleName, nameObj.surName].filter(Boolean).join(" ").trim();
}

function calculateAge(dob) {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(age, 0);
}

function sanitizeUser(user, role) {
  if (!user) return null;
  const copy = { ...user };
  delete copy.password;
  copy.role = role || copy.role;
  copy.fullName = fullName(copy.name);
  if (copy.dob) {
    copy.age = calculateAge(copy.dob);
  }
  return copy;
}

function generateHealthID() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `PHR-${year}-${rand}`;
}

function generateDoctorID() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DOC-${year}-${rand}`;
}

function generatePrescriptionID() {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RX-${year}-${rand}`;
}

async function logAudit({ actorId, actorName, actorRole, action, target = "", details = "" }) {
  try {
    await store.auditLogs.create({
      actorId: actorId || "system",
      actorName: actorName || "System",
      actorRole: actorRole || "system",
      action,
      target,
      details,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Failed to write audit log:", err.message);
  }
}

module.exports = {
  fullName,
  calculateAge,
  sanitizeUser,
  generateHealthID,
  generateDoctorID,
  generatePrescriptionID,
  logAudit,
};
