const Settings = require("../models/Settings");

exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
       // Seed default settings if none exist
       settings = await Settings.create({ lastUpdatedBy: "system" });
    }
    res.status(200).json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal server error occurred", error: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const adminEmail = req.headers['x-user-email'] || 'Unknown Admin';
    const { maintenanceMode, globalAnnouncement, maxUsersAllowed } = req.body;
    
    let settings = await Settings.findOne();
    if(!settings) {
       settings = new Settings({});
    }

    if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
    if (globalAnnouncement !== undefined) settings.globalAnnouncement = globalAnnouncement;
    if (maxUsersAllowed !== undefined) settings.maxUsersAllowed = maxUsersAllowed;
    
    settings.lastUpdatedBy = adminEmail;
    settings.updatedAt = Date.now();
    
    await settings.save();

    res.status(200).json({ success: true, message: "System settings updated successfully", settings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update settings", error: err.message });
  }
};
