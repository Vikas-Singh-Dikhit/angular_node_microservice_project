const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
  maintenanceMode: { type: Boolean, default: false },
  globalAnnouncement: { type: String, default: 'Welcome to the Microservices Platform!' },
  maxUsersAllowed: { type: Number, default: 1000 },
  lastUpdatedBy: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Settings", settingsSchema);
