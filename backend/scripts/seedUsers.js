const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding sample users...");

    const accounts = [
      {
        name: "Manthan Joshi",
        email: "patient@medislot.com",
        password: await bcrypt.hash("Patient@123", 10),
        phone: "9876543210",
        role: "patient"
      },
      {
        name: "Dr. Aarav Mehta",
        email: "doctor@medislot.com",
        password: await bcrypt.hash("Doctor@123", 10),
        phone: "9876543211",
        role: "doctor"
      },
      {
        name: "Clinic Admin",
        email: "admin@medislot.com",
        password: await bcrypt.hash("Admin@123", 10),
        phone: "9876543212",
        role: "admin"
      }
    ];

    for (const acc of accounts) {
      const exists = await User.findOne({ email: acc.email });
      if (!exists) {
        await User.create(acc);
        console.log(`Created sample ${acc.role}: ${acc.email}`);
      } else {
        console.log(`User ${acc.email} already exists. Skipping.`);
      }
    }
  } catch (err) {
    console.error("Error seeding users:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
