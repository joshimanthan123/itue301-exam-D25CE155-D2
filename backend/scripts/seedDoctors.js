const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");

const sampleDoctors = [
  {
    name: "Dr. Aarav Mehta",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true
  },
  {
    name: "Dr. Priya Sharma",
    specialization: "Dermatologist",
    consultationFee: 700,
    isAvailable: true
  },
  {
    name: "Dr. Rohan Patel",
    specialization: "Cardiologist",
    consultationFee: 1200,
    isAvailable: false
  },
  {
    name: "Dr. Neha Desai",
    specialization: "Pediatrician",
    consultationFee: 600,
    isAvailable: true
  }
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding doctors...");

    const existingCount = await Doctor.countDocuments();
    if (existingCount > 0) {
      console.log(`Doctor collection already has ${existingCount} records. Skipping insert.`);
    } else {
      const inserted = await Doctor.insertMany(sampleDoctors);
      console.log(`Seeded ${inserted.length} doctors successfully.`);
    }
  } catch (err) {
    console.error("Error seeding doctors:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
