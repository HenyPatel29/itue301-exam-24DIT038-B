
const Doctor = require("../models/Doctor");
const NodeCache = require("node-cache");

// Cache expires automatically after 60 seconds
const doctorCache = new NodeCache({ stdTTL: 60 });

// GET ALL DOCTORS
const getDoctors = async (req, res) => {
  try {
    const cachedDoctors = doctorCache.get("doctors:all");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find();

    doctorCache.set("doctors:all", doctors);

    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      doctors
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch doctors."
    });
  }
};

// TOGGLE DOCTOR AVAILABILITY
const toggleDoctorAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    doctor.isAvailable = !doctor.isAvailable;

    await doctor.save();

    // Remove old cached doctor data
    doctorCache.del("doctors:all");

    return res.status(200).json({
      success: true,
      message: "Doctor availability updated successfully.",
      doctor
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update doctor availability."
    });
  }
};

module.exports = {
  getDoctors,
  toggleDoctorAvailability
};
