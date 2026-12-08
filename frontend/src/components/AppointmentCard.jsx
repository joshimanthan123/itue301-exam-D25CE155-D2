const STATUS_COLORS = {
  booked: { bg: "#dbeafe", text: "#1d4ed8", border: "#93c5fd" },
  "checked-in": { bg: "#ccfbf1", text: "#0f766e", border: "#5eead4" },
  "in-consultation": { bg: "#ffedd5", text: "#c2410c", border: "#fdba74" },
  completed: { bg: "#dcfce7", text: "#15803d", border: "#86efac" },
  cancelled: { bg: "#f1f5f9", text: "#475569", border: "#cbd5e1" }
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return "N/A";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) => {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>
        <div className="badge-group">
          {visitType === "video" && <span className="video-tag">VIDEO</span>}
          <span
            className="status-badge"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="card-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value" style={{ textTransform: "capitalize" }}>
            {visitType}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Consultation Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === "booked" && typeof onCancel === "function" && (
        <div className="card-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </article>
  );
};

export default AppointmentCard;
