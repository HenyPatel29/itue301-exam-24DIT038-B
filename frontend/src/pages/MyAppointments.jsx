
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";
import "./MyAppointments.css";

function MyAppointments() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [visitFilter, setVisitFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/appointments/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your appointments. Please try again.");
        }

        setAppointments(data.appointments || []);
      } catch (err) {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAppointments();
    } else {
      navigate("/");
    }
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const appointment = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );

    if (!appointment) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      if (!response.ok) {
        alert(data.message || "Unable to cancel appointment.");
        return;
      }

      setAppointments((previous) =>
        previous.map((item) =>
          item._id === appointment._id
            ? { ...item, status: data.appointment.status }
            : item
        )
      );

      alert("Appointment cancelled successfully.");
    } catch (err) {
      alert("Something went wrong. Please try again.");
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesStatus =
      statusFilter === "all" || appointment.status === statusFilter;

    const matchesVisit =
      visitFilter === "all" || appointment.visitType === visitFilter;

    return matchesStatus && matchesVisit;
  });

  return (
    <div className="my-appointments-page">
      <div className="appointments-heading">
        <div>
          <p className="appointments-subtitle">YOUR HEALTH, OUR PRIORITY</p>
          <h1>My Appointments</h1>
          <p>View and manage all your clinic appointments.</p>
        </div>

        <button
          className="book-new-btn"
          onClick={() => navigate("/book-appointment")}
        >
          + Book Appointment
        </button>
      </div>

      <div className="appointment-filters">
        <div>
          <label>Filter by Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In-consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label>Filter by Visit Type</label>
          <select
            value={visitFilter}
            onChange={(e) => setVisitFilter(e.target.value)}
          >
            <option value="all">All Visit Types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="appointments-message">Loading appointments...</p>
      ) : error ? (
        <p className="appointments-error">{error}</p>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-appointments">
          <h3>No appointments found</h3>
          <p>Try changing your filters or book a new appointment.</p>
        </div>
      ) : (
        <div className="appointments-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || "Doctor"}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointments;
