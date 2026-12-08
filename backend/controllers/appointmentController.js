const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

const ALLOWED_TRANSITIONS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed"
};

const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType } = req.body;
    const normalizedDate = req.normalizedDate;

    // 1 & 2. Check doctor existence and availability
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? "Selected doctor does not exist."
          : "Selected doctor is currently unavailable."
      });
    }

    // 4 & 5. Check for slot clash (non-cancelled appointment for same doctor, date, and timeSlot)
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: "cancelled" }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked for the selected doctor."
      });
    }

    // 6 & 7. Server-side fee calculation (ignore client-supplied fee)
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // 8. Generate unique appointmentNo
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const appointmentNo = `MS${Date.now()}${randomDigits}`;

    // 9. Save appointment
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: "booked"
    });

    // Emit asynchronous reminder event (does not block HTTP 201 response)
    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date.toISOString().split("T")[0],
      timeSlot: appointment.timeSlot
    });

    // 10. Return HTTP 201
    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointmentNo: appointment.appointmentNo,
      appointment
    });
  } catch (err) {
    return next(err);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      appointments
    });
  } catch (err) {
    return next(err);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, timeSlot: 1 })
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email phone");

    return res.status(200).json({
      success: true,
      appointments
    });
  } catch (err) {
    return next(err);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    // Owner only check
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only cancel your own appointments."
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel appointment with status '${appointment.status}'. Only 'booked' appointments can be cancelled.`
      });
    }

    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment
    });
  } catch (err) {
    return next(err);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    const nextAllowedStatus = ALLOWED_TRANSITIONS[appointment.status];
    if (!nextAllowedStatus || status !== nextAllowedStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${status}'.`
      });
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    await appointment.populate("patientId", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
