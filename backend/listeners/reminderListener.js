
const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", (appointment) => {
  const startTime = new Date().toLocaleTimeString();

  console.log(
    `[REMINDER] start - ${startTime} - Appointment ${appointment.appointmentNo}`
  );

  setTimeout(() => {
    try {
      console.log(
        `[REMINDER] SMS sent to patient for appointment ${appointment.appointmentNo}`
      );

      const doneTime = new Date().toLocaleTimeString();

      console.log(
        `[REMINDER] done - ${doneTime} - Appointment ${appointment.appointmentNo}`
      );
    } catch (error) {
      console.error("[REMINDER] Error:", error.message);
    }
  }, 2000);
});

module.exports = appointmentEvents;
