
const mongoose = require("mongoose");

const allowedTimeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const allowedVisitTypes = ["in-person", "video"];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  // Check doctor ID
  if (!mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid doctor."
    });
  }

  // Check date format
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid appointment date."
    });
  }

  // Check whether the date actually exists
  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid appointment date."
    });
  }

  // Compare against today's local date
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  if (date < todayString) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past."
    });
  }

  // Check time slot
  if (!allowedTimeSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid time slot."
    });
  }

  // Check visit type
  if (!allowedVisitTypes.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid visit type."
    });
  }

  next();
};

module.exports = validateAppointment;
