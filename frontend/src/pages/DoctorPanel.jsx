import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Manage doctor availability and advance patient consultation statuses
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <div className="loading-state">Loading clinic schedule...</div>
      ) : (
        <>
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
                      <td>{doc.name}</td>
                      <td>{doc.specialization}</td>
                      <td>₹{doc.consultationFee}</td>
                      <td>{doc.isAvailable ? "Available" : "Unavailable"}</td>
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
                    <th>Date & Slot</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Transition</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center" }}>
                        No appointments scheduled yet.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((apt) => {
                      const next = NEXT_STATUS[apt.status];
                      return (
                        <tr key={apt._id}>
                          <td>{apt.appointmentNo}</td>
                          <td>{apt.patientId?.name || "Patient"}</td>
                          <td>{apt.doctorId?.name || "Doctor"}</td>
                          <td>
                            {new Date(apt.date).toISOString().split("T")[0]} ({apt.timeSlot})
                          </td>
                          <td style={{ textTransform: "capitalize" }}>{apt.visitType}</td>
                          <td style={{ textTransform: "capitalize" }}>{apt.status}</td>
                          <td>
                            {next ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdvanceStatus(apt)}
                              >
                                Move to {next}
                              </button>
                            ) : (
                              <span style={{ color: "#64748b", fontSize: "0.82rem" }}>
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
    </div>
  );
};

export default DoctorPanel;
