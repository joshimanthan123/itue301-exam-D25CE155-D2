import { motion } from "framer-motion";
import { Calendar, Clock, Video, Building2, IndianRupee, XCircle } from "lucide-react";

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
    <motion.article
      className="appointment-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>
        <div className="badge-group">
          {visitType === "video" && (
            <span className="video-tag">
              <Video size={11} style={{ marginRight: "3px", verticalAlign: "-1px" }} />
              VIDEO
            </span>
          )}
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
          <span className="detail-label">
            <Calendar size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            Date
          </span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">
            <Clock size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            Time Slot
          </span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">
            {visitType === "video" ? (
              <Video size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            ) : (
              <Building2 size={12} style={{ marginRight: "4px", verticalAlign: "-1px" }} />
            )}
            Visit Type
          </span>
          <span className="detail-value" style={{ textTransform: "capitalize" }}>
            {visitType}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">
            <IndianRupee size={12} style={{ marginRight: "2px", verticalAlign: "-1px" }} />
            Consultation Fee
          </span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === "booked" && typeof onCancel === "function" && (
        <div className="card-footer">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            <XCircle size={15} />
            Cancel Appointment
          </motion.button>
        </div>
      )}
    </motion.article>
  );
};

export default AppointmentCard;
