import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Stethoscope,
  CalendarCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRightCircle
} from "lucide-react";
import {
  getDoctors,
  updateDoctor,
  getAllAppointments,
  updateAppointmentStatus
} from "../services/api";
import { useAuth } from "../context/AuthContext";

const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed"
};

const DoctorPanel = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate("/", { replace: true });
  }, [logout, navigate]);

  useEffect(() => {
    let active = true;
    const loadPanelData = async () => {
      setLoading(true);
      setError("");
      try {
        const [docRes, aptRes] = await Promise.all([
          getDoctors(),
          getAllAppointments(token, handleUnauthorized)
        ]);
        if (!active) return;
        setDoctors(docRes.doctors || []);
        setAppointments(aptRes.appointments || []);
      } catch (err) {
        if (active) setError(err.message || "Failed to load Doctor Panel data.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPanelData();
    return () => {
      active = false;
    };
  }, [token, handleUnauthorized]);

  const handleToggleAvailability = async (doctor) => {
    setError("");
    setFeedback("");
    try {
      const res = await updateDoctor(
        doctor._id,
        { isAvailable: !doctor.isAvailable },
        token,
        handleUnauthorized
      );
      setDoctors((prev) =>
        prev.map((d) => (d._id === doctor._id ? res.doctor : d))
      );
      setFeedback(`${doctor.name} availability updated (cache invalidated).`);
    } catch (err) {
      setError(err.message || "Failed to update doctor availability.");
    }
  };

  const handleAdvanceStatus = async (apt) => {
    const nextStatus = NEXT_STATUS[apt.status];
    if (!nextStatus) return;

    setError("");
    setFeedback("");
    try {
      const res = await updateAppointmentStatus(
        apt._id,
        nextStatus,
        token,
        handleUnauthorized
      );
      setAppointments((prev) =>
        prev.map((item) => (item._id === apt._id ? res.appointment : item))
      );
      setFeedback(
        `Appointment ${apt.appointmentNo} moved to '${res.appointment.status}'.`
      );
    } catch (err) {
      setError(err.message || "Failed to update appointment status.");
    }
  };

  const availableCount = doctors.filter((d) => d.isAvailable).length;
  const pendingCount = appointments.filter(
    (a) => a.status === "booked" || a.status === "checked-in" || a.status === "in-consultation"
  ).length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Manage doctor availability and advance patient consultation statuses
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="skeleton-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Stethoscope size={22} />
              </div>
              <div>
                <div className="stat-value">
                  {availableCount}/{doctors.length}
                </div>
                <div className="stat-label">Available Doctors</div>
              </div>
            </div>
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
                <div className="stat-value">{pendingCount}</div>
                <div className="stat-label">Active Queue</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <div className="stat-value">{completedCount}</div>
                <div className="stat-label">Completed Visits</div>
              </div>
            </div>
          </div>

          <section className="panel-section">
            <h2 className="section-title">Doctor Availability</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc._id}>
                      <td>
                        <strong>{doc.name}</strong>
                      </td>
                      <td>{doc.specialization}</td>
                      <td>₹{doc.consultationFee}</td>
                      <td>
                        <span className={`avail-pill ${doc.isAvailable ? "open" : "closed"}`}>
                          {doc.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggleAvailability(doc)}
                        >
                          Mark {doc.isAvailable ? "Unavailable" : "Available"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel-section">
            <h2 className="section-title">Clinic Appointments</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Appointment No</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date &amp; Slot</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Transition</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>
                        No appointments scheduled yet.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((apt) => {
                      const next = NEXT_STATUS[apt.status];
                      return (
                        <tr key={apt._id}>
                          <td>
                            <strong>{apt.appointmentNo}</strong>
                          </td>
                          <td>{apt.patientId?.name || "Patient"}</td>
                          <td>{apt.doctorId?.name || "Doctor"}</td>
                          <td>
                            {new Date(apt.date).toISOString().split("T")[0]} ({apt.timeSlot})
                          </td>
                          <td style={{ textTransform: "capitalize" }}>{apt.visitType}</td>
                          <td style={{ textTransform: "capitalize" }}>
                            <strong>{apt.status}</strong>
                          </td>
                          <td>
                            {next ? (
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdvanceStatus(apt)}
                              >
                                <ArrowRightCircle size={14} />
                                Move to {next}
                              </motion.button>
                            ) : (
                              <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                                No further action
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </motion.div>
  );
};

export default DoctorPanel;
