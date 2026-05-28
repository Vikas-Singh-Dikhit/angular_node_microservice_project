const express = require("express");
const router = express.Router();
const adminUserController = require("../controllers/adminUserController");

// Get all users
router.get("/", adminUserController.getAllUsers);

// Create new user/admin
router.post("/", adminUserController.createUser);

// Update user details
router.put("/:id", adminUserController.updateUser);

// Delete user
router.delete("/:id", adminUserController.deleteUser);

module.exports = router;
