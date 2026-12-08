import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Stethoscope,
  Calendar,
  Clock,
  Building2,
  Video,
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import { getDoctors, bookAppointment } from "../services/api";
import { useAuth } from "../context/AuthContext";

const ALLOWED_TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const BookAppointmentPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedNo, setBookedNo] = useState("");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const data = await getDoctors();
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        } else if (list.length > 0) {
          setDoctorId(list[0]._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load doctors.");
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  const handleUnauthorized = () => {
    logout();
    navigate("/", { replace: true });
  };

  // Derived payable fee calculated during rendering (not stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBookedNo("");
    setSubmitting(true);

    try {
      const data = await bookAppointment(
        { doctorId, date, timeSlot, visitType },
        token,
        handleUnauthorized
      );
      setBookedNo(data.appointmentNo || data.appointment?.appointmentNo || "");
    } catch (err) {
      setError(err.message || "Failed to book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Choose your specialist, preferred date, morning slot, and consultation mode
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {bookedNo && (
        <motion.div
          className="alert alert-success"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <CheckCircle2 size={18} />
          <span>
            Appointment confirmed! Your appointment number is <strong>{bookedNo}</strong>.
          </span>
        </motion.div>
      )}

      {loadingDoctors ? (
        <div className="skeleton-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : (
        <form className="booking-layout" onSubmit={handleSubmit}>
          <div className="card form-grid">
            <div className="form-group">
              <label htmlFor="doctor">
                <Stethoscope size={14} style={{ marginRight: "5px", verticalAlign: "-2px" }} />
                Select Doctor
              </label>
              <select
                id="doctor"
                className="form-control"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">-- Choose a doctor --</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialization}) – ₹{doc.consultationFee}
                    {!doc.isAvailable ? " [Unavailable]" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">
                <Calendar size={14} style={{ marginRight: "5px", verticalAlign: "-2px" }} />
                Appointment Date
              </label>
              <input
                id="date"
                type="date"
                className="form-control"
                value={date}
                min={todayStr}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Clock size={14} style={{ marginRight: "5px", verticalAlign: "-2px" }} />
                Select Time Slot
              </label>
              <div className="slots-grid">
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <motion.button
                    key={slot}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className={`slot-btn ${timeSlot === slot ? "selected" : ""}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="radio-group">
                <label
                  className={`radio-option ${visitType === "in-person" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === "in-person"}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <Building2 size={16} />
                  <span>In-Person (100%)</span>
                </label>
                <label
                  className={`radio-option ${visitType === "video" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === "video"}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <Video size={16} />
                  <span>Video Call (20% Off)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="card summary-card">
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>
              Booking Summary
            </h2>

            <div className="summary-row">
              <span style={{ color: "var(--muted)" }}>Doctor</span>
              <strong>{selectedDoctor ? selectedDoctor.name : "Not selected"}</strong>
            </div>
            <div className="summary-row">
              <span style={{ color: "var(--muted)" }}>Specialization</span>
              <span>{selectedDoctor ? selectedDoctor.specialization : "—"}</span>
            </div>
            <div className="summary-row">
              <span style={{ color: "var(--muted)" }}>Date</span>
              <span>{date}</span>
            </div>
            <div className="summary-row">
              <span style={{ color: "var(--muted)" }}>Time Slot</span>
              <span>{timeSlot}</span>
            </div>
            <div className="summary-row">
              <span style={{ color: "var(--muted)" }}>Visit Mode</span>
              <span style={{ textTransform: "capitalize" }}>{visitType}</span>
            </div>

            <div className="fee-banner">
              <span>Payable Fee</span>
              <strong>₹{payableFee}</strong>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "1.1rem" }}
              disabled={submitting || !doctorId}
            >
              {submitting ? (
                <>
                  <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />
                  Booking...
                </>
              ) : (
                "Confirm Appointment"
              )}
            </motion.button>
          </div>
        </form>
      )}
    </motion.div>
  );
};

export default BookAppointmentPage;
