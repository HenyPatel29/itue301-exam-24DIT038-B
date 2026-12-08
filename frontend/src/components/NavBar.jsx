
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./NavBar.css";

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!token || location.pathname === "/" || location.pathname === "/register") {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to={role === "doctor" ? "/doctor" : "/book-appointment"} className="navbar-logo">
        MediSlot
      </Link>

      <div className="navbar-links">
        {role === "patient" && (
          <>
            <Link to="/book-appointment">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {role === "doctor" && (
          <Link to="/doctor">Dashboard</Link>
        )}

        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default NavBar;
