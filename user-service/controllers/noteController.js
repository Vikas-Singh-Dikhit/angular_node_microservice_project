const Note = require("../models/Note");

exports.getNotes = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    if(!userId) return res.status(401).json({ success: false, message: "Unauthorized. Missing User Identity." });
    
    const notes = await Note.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch notes", error: err.message });
  }
};

exports.createNote = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    if(!userId) return res.status(401).json({ success: false, message: "Unauthorized. Missing User Identity." });
    
    const { content } = req.body;
    if(!content) return res.status(400).json({ success: false, message: "Note content cannot be empty." });

    const note = await Note.create({ userId, content });
    res.status(201).json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to create note", error: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    const noteId = req.params.id;
    
    const note = await Note.findOneAndDelete({ _id: noteId, userId });
    if(!note) return res.status(404).json({ success: false, message: "Note not found or unauthorized." });
    
    res.status(200).json({ success: true, message: "Note deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete note", error: err.message });
  }
};
