const express = require("express");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/user-db")
  .then(() => {
    console.log("Connected to MongoDB for User Service");
  })
  .catch((err) => {
    console.error("User Service MongoDB connection Error:", err);
  });

app.use("/users", require("./routes/userRoutes"));

app.get("/", (req, res) => {
  res.send("User Service is running on port " + port);
});

// Handle undefined routes (404)
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `User Service Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('User Service Error: ', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'User Service Internal Server Error'
  });
});

const server = http.createServer(app);
server.listen(port, () => {
  console.log(`User Service is running on port ${port}`);
});
