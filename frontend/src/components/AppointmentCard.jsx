
import "./AppointmentCard.css";

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const formattedDate = new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  });

  const statusClass = status?.toLowerCase().replaceAll(" ", "-");

  return (
    <div className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <h3>{doctorName}</h3>
          <p className="appointment-number">
            Appointment No: {appointmentNo}
          </p>
        </div>

        <span className={`status-badge ${statusClass}`}>
          {status}
        </span>
      </div>

      <div className="appointment-details">
        <div>
          <span>Date</span>
          <strong>{formattedDate}</strong>
        </div>

        <div>
          <span>Time</span>
          <strong>{timeSlot}</strong>
        </div>

        <div>
          <span>Visit Type</span>
          <strong>
            {visitType === "video" ? "VIDEO" : "In-person"}
            {visitType === "video" && (
              <span className="video-tag">VIDEO</span>
            )}
          </strong>
        </div>

        <div>
          <span>Consultation Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      {status === "booked" && (
        <div className="appointment-card-footer">
          <button
            className="cancel-appointment-btn"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
