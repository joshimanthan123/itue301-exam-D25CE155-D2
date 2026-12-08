import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  AlertCircle,
  CalendarX2
} from "lucide-react";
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

  const upcomingCount = appointments.filter((a) => a.status === "booked").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const cancelledCount = appointments.filter((a) => a.status === "cancelled").length;

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {role === "admin" ? "All Clinic Appointments" : "My Appointments"}
          </h1>
          <p className="page-subtitle">
            View, filter, and manage scheduled clinic consultations
          </p>
        </div>
      </div>

      {!loading && !error && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <CalendarCheck size={22} />
            </div>
            <div>
              <div className="stat-value">{appointments.length}</div>
              <div className="stat-label">Total Appointments</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <Clock size={22} />
            </div>
            <div>
              <div className="stat-value">{upcomingCount}</div>
              <div className="stat-label">Upcoming (Booked)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div className="stat-value">{completedCount}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <XCircle size={22} />
            </div>
            <div>
              <div className="stat-value">{cancelledCount}</div>
              <div className="stat-label">Cancelled</div>
            </div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-item">
          <label htmlFor="statusFilter">
            <Filter size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            Filter by Status
          </label>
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
          <label htmlFor="visitTypeFilter">
            <Filter size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            Filter by Visit Type
          </label>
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

      {actionMessage && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{actionMessage}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="skeleton-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <CalendarX2 size={36} color="var(--muted)" />
          <strong style={{ color: "var(--text)" }}>No appointments found</strong>
          <span>No appointments match the selected status and visit type filters.</span>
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
              onCancel={role === "patient" ? handleCancel : undefined}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default MyAppointmentsPage;
