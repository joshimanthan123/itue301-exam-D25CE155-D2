import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Schedule an in-person or video consultation with our clinic specialists
          </p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: "620px" }}>
        {error && <div className="alert alert-error">{error}</div>}
        {bookedNo && (
          <div className="alert alert-success">
            Appointment confirmed! Your appointment number is <strong>{bookedNo}</strong>.
          </div>
        )}

        {loadingDoctors ? (
          <div className="loading-state">Loading available doctors...</div>
        ) : (
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Select Doctor</label>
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
              <label htmlFor="date">Appointment Date</label>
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
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                className="form-control"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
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
                  <span>Video Call (20% Off)</span>
                </label>
              </div>
            </div>

            <div className="fee-banner">
              <span>Payable Consultation Fee</span>
              <strong>₹{payableFee}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !doctorId}
            >
              {submitting ? "Booking..." : "Confirm Appointment"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
