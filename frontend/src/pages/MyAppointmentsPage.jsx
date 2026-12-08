import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMyAppointments, getAllAppointments, cancelAppointment } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "checked-in",
  "in-consultation",
  "completed",
  "cancelled"
];

const VISIT_TYPE_OPTIONS = ["All", "in-person", "video"];

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");
  const [visitTypeFilter, setVisitTypeFilter] = useState("All");

  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate("/", { replace: true });
  }, [logout, navigate]);

  useEffect(() => {
    let active = true;

    const fetchAppointments = async () => {
      setLoading(true);
      setError("");
      try {
        const data =
          role === "admin"
            ? await getAllAppointments(token, handleUnauthorized)
            : await getMyAppointments(token, handleUnauthorized);
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (active) {
          setError("Unable to load your appointments. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, role, handleUnauthorized]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((apt) => apt.appointmentNo === appointmentNo);
    if (!target) return;

    setActionMessage("");
    setError("");

    try {
      const data = await cancelAppointment(target._id, token, handleUnauthorized);
      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((apt) => (apt._id === updated._id ? updated : apt))
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      setError(err.message || "Failed to cancel appointment.");
    }
  };

  const filteredAppointments = appointments.filter((apt) => {
    const matchesStatus = statusFilter === "All" || apt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === "All" || apt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            View, filter, and manage your scheduled clinic consultations
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-item">
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
          <select
            id="visitTypeFilter"
            className="form-control"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading your appointments...</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          No appointments found matching the selected filters.
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((apt) => (
            <AppointmentCard
              key={apt._id}
              appointmentNo={apt.appointmentNo}
              doctorName={apt.doctorId?.name || "Doctor"}
              date={apt.date}
              timeSlot={apt.timeSlot}
              visitType={apt.visitType}
              status={apt.status}
              fee={apt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointmentsPage;
