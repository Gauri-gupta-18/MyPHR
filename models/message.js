const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId: { type: String, required: true },
    senderRole: { type: String, enum: ["patient", "doctor", "admin"], required: true },
    senderName: { type: String, required: true },
    recipientId: { type: String, required: true },
    recipientRole: { type: String, enum: ["patient", "doctor", "admin"], required: true },
    recipientName: { type: String, required: true },
    patientHealthID: { type: String, default: "" },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
