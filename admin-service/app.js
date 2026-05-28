const express = require("express");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/admin-db")
  .then(() => {
    console.log("Connected to MongoDB for Admin Service");
  })
  .catch((err) => {
    console.error("Admin Service MongoDB connection Error:", err);
  });

app.use("/admin", require("./routes/adminRoutes"));

app.get("/", (req, res) => {
  res.send("Admin Service is running on port " + port);
});

// Handle undefined routes (404)
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Admin Service Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Admin Service Error: ', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Admin Service Internal Server Error'
  });
});

const server = http.createServer(app);
server.listen(port, () => {
  console.log(`Admin Service is running on port ${port}`);
});
