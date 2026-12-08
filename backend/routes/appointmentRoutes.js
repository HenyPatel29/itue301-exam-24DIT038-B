
const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

// Book appointment
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  createAppointment
);

// Get patient's appointments
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  getMyAppointments
);

// Cancel appointment
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("patient"),
  cancelAppointment
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  updateAppointmentStatus
);

module.exports = router;
