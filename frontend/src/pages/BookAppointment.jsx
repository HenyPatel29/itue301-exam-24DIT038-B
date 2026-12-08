
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./BookAppointment.css";

function BookAppointment() {
  const { token } = useAuth();
  const API_URL = import.meta.env.VITE_API_URL;

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const slots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
  ];

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API_URL}/doctors`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load doctors.");
        }

        setDoctors(data.doctors || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [API_URL]);

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === doctorId
  );

  // Calculate fee directly during render
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleBooking = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed.");
      }

      const appointmentNo =
        data.appointment?.appointmentNo || data.appointmentNo;

      setMessage(
        `Appointment booked successfully! ${appointmentNo ? `Appointment No: ${appointmentNo}` : ""}`
      );

      setDoctorId("");
      setDate("");
      setTimeSlot("");
      setVisitType("in-person");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="booking-loading">Loading doctors...</div>;
  }

  return (
    <div className="booking-page">
      <div className="booking-header">
        <div>
          <span className="booking-tag">MEDISLOT HEALTHCARE</span>
          <h1>Book Your Appointment</h1>
          <p>Find the right specialist and schedule your consultation.</p>
        </div>
        <div className="booking-icon">✚</div>
      </div>

      <div className="booking-layout">
        <form className="booking-card" onSubmit={handleBooking}>
          <div className="section-heading">
            <span className="section-number">01</span>
            <div>
              <h2>Appointment Details</h2>
              <p>Choose your doctor and preferred schedule.</p>
            </div>
          </div>

          {error && <div className="booking-error">{error}</div>}
          {message && <div className="booking-success">{message}</div>}

          <div className="form-group">
            <label>Select Doctor</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option
                  key={doctor._id}
                  value={doctor._id}
                  disabled={!doctor.isAvailable}
                >
                  {doctor.name} — {doctor.specialization}
                  {!doctor.isAvailable ? " (Unavailable)" : ""}
                </option>
              ))}
            </select>
          </div>

          {selectedDoctor && (
            <div className="selected-doctor">
              <div className="doctor-avatar">Dr</div>
              <div>
                <strong>{selectedDoctor.name}</strong>
                <p>{selectedDoctor.specialization}</p>
              </div>
              <span className="available-label">Available</span>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Appointment Date</label>
              <input
                type="date"
                value={date}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Time Slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                <option value="">Select time</option>
                {slots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Consultation Type</label>
            <div className="visit-options">
              <button
                type="button"
                className={visitType === "in-person" ? "visit-option active" : "visit-option"}
                onClick={() => setVisitType("in-person")}
              >
                <span>🏥</span>
                <span>
                  <strong>In-person</strong>
                  <small>Visit the clinic</small>
                </span>
              </button>

              <button
                type="button"
                className={visitType === "video" ? "visit-option active" : "visit-option"}
                onClick={() => setVisitType("video")}
              >
                <span>💻</span>
                <span>
                  <strong>Video Consultation</strong>
                  <small>Consult from home</small>
                </span>
              </button>
            </div>
          </div>

          <button
            className="confirm-booking"
            type="submit"
            disabled={!selectedDoctor || !selectedDoctor.isAvailable}
          >
            Confirm Appointment <span>→</span>
          </button>
        </form>

        <aside className="booking-summary">
          <div className="summary-icon">₹</div>
          <h2>Booking Summary</h2>
          <p>Your consultation details</p>

          <div className="summary-line">
            <span>Doctor</span>
            <strong>{selectedDoctor ? selectedDoctor.name : "Not selected"}</strong>
          </div>

          <div className="summary-line">
            <span>Date</span>
            <strong>{date || "Not selected"}</strong>
          </div>

          <div className="summary-line">
            <span>Time</span>
            <strong>{timeSlot || "Not selected"}</strong>
          </div>

          <div className="summary-line">
            <span>Visit Type</span>
            <strong>{visitType === "video" ? "Video" : "In-person"}</strong>
          </div>

          <div className="summary-total">
            <span>Total Payable</span>
            <strong>₹{payableFee}</strong>
          </div>

          {visitType === "video" && selectedDoctor && (
            <p className="discount-note">20% discount applied for video consultation.</p>
          )}

          <div className="secure-note">
            <span>✓</span>
            Your appointment details are securely processed.
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookAppointment;
