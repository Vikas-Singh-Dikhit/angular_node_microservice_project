const express = require("express");
const router = express.Router();
const { getProfile } = require("../controllers/userController");
const { getNotes, createNote, deleteNote } = require("../controllers/noteController");

// Profile Routes
router.get("/profile", getProfile);

// Personal Notes CRUD (For standard users)
router.get("/notes", getNotes);
router.post("/notes", createNote);
router.delete("/notes/:id", deleteNote);

module.exports = router;
