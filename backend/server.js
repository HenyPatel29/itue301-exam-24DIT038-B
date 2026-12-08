
const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./listeners/reminderListener");

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Authentication routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/doctors", doctorRoutes);
app.use("/api/v1/appointments", appointmentRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MediSlot Backend is Running!"
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
