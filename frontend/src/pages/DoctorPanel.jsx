
import "./DoctorPanel.css";

function DoctorPanel() {
  return (
    <div className="doctor-panel">
      <div className="doctor-panel-content">
        <p className="doctor-subtitle">MEDISLOT CLINIC</p>
        <h1>Doctor Dashboard</h1>
        <p>Welcome to your doctor panel.</p>

        <div className="doctor-placeholder">
          <h3>Appointment Management</h3>
          <p>
            Your appointment management features will be available here.
          </p>
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
