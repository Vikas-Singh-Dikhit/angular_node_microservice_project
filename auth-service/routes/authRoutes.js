const express = require("express");
const { body } = require("express-validator");
const router = express.Router();

const { register, login } = require("../controllers/authController");

router.post(
  "/register",
  [
    body("email").trim().toLowerCase().matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/).withMessage("Please provide a valid standard email address"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long")
  ],
  register
);

router.post(
  "/login",
  [
    body("email").trim().toLowerCase().matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/).withMessage("Please provide a valid standard email address"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  login
);

module.exports = router;
