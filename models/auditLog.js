const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: String, default: "system" },
    actorName: { type: String, default: "System" },
    actorRole: { type: String, default: "system" },
    action: { type: String, required: true },
    target: { type: String, default: "" },
    details: { type: String, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
