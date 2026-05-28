const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const http = require("http");

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/auth-db")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection Error:", err);
  });

app.use("/auth", require("./routes/authRoutes.js"));
app.use("/admin-users", require("./routes/adminUserRoutes.js"));

// Handle undefined routes (404)
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Auth Service Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Auth Service Error: ', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Auth Service Internal Server Error'
  });
});

const server = http.createServer(app);
server.listen(port, () => {
  console.log(`Auth Service listening at http://localhost:${port}`);
});
