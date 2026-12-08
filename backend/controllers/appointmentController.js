
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const appointmentEvents = require("../events/appointmentEvents");

// Book a new appointment
const createAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // 1. Find the selected doctor
    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    // 2. Check doctor availability
    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This doctor is currently unavailable."
      });
    }

    // 3. Convert date to midnight UTC
    const appointmentDate = new Date(`${date}T00:00:00.000Z`);

    // 4. Check for an existing appointment
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked. Please select another slot."
      });
    }

    // 5. Calculate fee on the server
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // 6. Generate unique appointment number
    const appointmentNo =
      `MS${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    // 7. Save appointment in MongoDB
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: "booked"
    });

    // 8. Emit appointment-booked event
    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });

    // 9. Send successful response immediately
    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment
    });

  } catch (error) {
    console.error("Appointment booking error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment details.",
        errors: Object.values(error.errors).map(
          (item) => item.message
        )
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate appointment details."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while booking appointment."
    });
  }
};


// Get appointments belonging to the logged-in patient
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    console.error("Fetch appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your appointments."
    });
  }
};


// Cancel an appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this appointment."
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled."
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment
    });

  } catch (error) {
    console.error("Cancellation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment."
    });
  }
};


// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    const nextStatus = {
      "booked": "checked-in",
      "checked-in": "in-consultation",
      "in-consultation": "completed"
    };

    const expectedStatus = nextStatus[appointment.status];

    if (!expectedStatus || req.body.status !== expectedStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status update. Next status must be ${expectedStatus || "none"}.`
      });
    }

    appointment.status = expectedStatus;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment
    });

  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating appointment status."
    });
  }
};


module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
