
const express = require("express");
const router = express.Router();

const {
  getDoctors,
  toggleDoctorAvailability
} = require("../controllers/doctorController");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

// Public: Get all doctors
router.get("/", getDoctors);

// Doctor only: Toggle availability
router.patch(
  "/:id",
  authGuard,
  authorize("doctor"),
  toggleDoctorAvailability
);

module.exports = router;
