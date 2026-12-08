
const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getMyAppointments
} = require("../controllers/appointmentController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

// Book an appointment
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  createAppointment
);

// Get logged-in patient's appointments
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

module.exports = router;
