const Doctor = require("../models/Doctor");
const cache = require("../utils/cache");

const DOCTORS_CACHE_KEY = "doctors:all";

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      doctors
    });
  } catch (err) {
    return next(err);
  }
};

const updateDoctor = async (req, res, next) => {
  try {
    const { isAvailable, consultationFee, specialization, name } = req.body;
    const updates = {};

    if (typeof isAvailable === "boolean") {
      updates.isAvailable = isAvailable;
    }
    if (consultationFee !== undefined) {
      updates.consultationFee = consultationFee;
    }
    if (specialization !== undefined) {
      updates.specialization = specialization;
    }
    if (name !== undefined) {
      updates.name = name;
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully.",
      doctor
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDoctors,
  updateDoctor
};
