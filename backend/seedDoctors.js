
require("dotenv").config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const doctors = [
  {
    name: "Dr. Rahul Sharma",
    specialization: "Cardiologist",
    consultationFee: 800,
    isAvailable: true
  },
  {
    name: "Dr. Priya Patel",
    specialization: "Dermatologist",
    consultationFee: 500,
    isAvailable: true
  },
  {
    name: "Dr. Amit Shah",
    specialization: "Neurologist",
    consultationFee: 1000,
    isAvailable: false
  }
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});
    await Doctor.insertMany(doctors);

    console.log("3 Doctors Added Successfully!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Seeding Error:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
};

seedDoctors();
