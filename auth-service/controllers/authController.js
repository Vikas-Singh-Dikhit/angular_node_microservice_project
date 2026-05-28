const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

const secret = process.env.JWT_SECRET || "mysecretkey";

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        message: "Validation failed. Please check your data.", 
        errors: errors.array().map(err => ({ field: err.path, message: err.msg })) 
      });
    }

    const { email, password, role, adminSecret } = req.body;
    
    // Determine the role securely
    let userRole = "user";
    if (role === "admin") {
      if (adminSecret === (process.env.ADMIN_SECRET || "admin123")) {
        userRole = "admin";
      } else {
        return res.status(403).json({ success: false, message: "Invalid admin secret. Registration denied." });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists."
      });
    }

    // CHECK MAXIMUM PLATFORM USERS LIMIT (From Admin-DB via Admin-Service)
    try {
       const settingsResponse = await fetch((process.env.ADMIN_SERVICE_URL || 'http://localhost:3003') + '/admin/settings');
       if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          const maxAllowed = settingsData.settings?.maxUsersAllowed;
          
          if (maxAllowed) {
             const currentUserCount = await User.countDocuments();
             if (currentUserCount >= maxAllowed) {
                return res.status(403).json({
                   success: false,
                   message: `Registration is temporarily locked. The platform has reached its maximum user capacity (${maxAllowed} users).`
                });
             }
          }
       }
    } catch (err) {
       console.warn("Could not reach admin-service for settings check. Proceeding with fallback registration.");
    }

    const user = await User.create({ email, password, role: userRole });
    res.status(201).json({ success: true, message: "User registered successfully", user: { id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal server error occurred", error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        message: "Validation failed. Please check your credentials.", 
        errors: errors.array().map(err => ({ field: err.path, message: err.msg })) 
      });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    // CHECK MAINTENANCE MODE (From Admin-DB via Admin-Service)
    try {
       const settingsResponse = await fetch((process.env.ADMIN_SERVICE_URL || 'http://localhost:3003') + '/admin/settings');
       if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          const isMaintenance = settingsData.settings?.maintenanceMode;
          
          if (isMaintenance && user.role !== "admin") {
             return res.status(403).json({
                success: false,
                message: "System is under maintenance. Only administrators can log in right now."
             });
          }
       }
    } catch (err) {
       console.warn("Could not reach admin-service for settings check. Proceeding with fallback login.");
    }

    const token = jwt.sign({ userId: user._id, role: user.role, email: user.email }, secret);
    res.status(200).json({ success: true, message: "Login successful", token });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal server error occurred", error: err.message });
  }
};
