require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Faculty = require("./models/Faculty");
const Attendance = require("./models/Attendance");
const auth = require("./middleware/auth");

const app = express();
app.use(express.json());

// ---------- Helpers ----------
const todayString = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD (local time)
const isValidDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d));

// ---------- DB ----------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB error:", err.message);
    process.exit(1);
  });

// ---------- Auth Routes ----------
// Register faculty (used to create test users)
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }
    if (await Faculty.findOne({ email })) {
      return res.status(409).json({ message: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const faculty = await Faculty.create({ name, email, password: hashed, department });
    res.status(201).json({
      message: "Faculty registered",
      faculty: { id: faculty._id, name: faculty.name, email: faculty.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login -> JWT
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }
    const faculty = await Faculty.findOne({ email: email.toLowerCase() });
    if (!faculty || !(await bcrypt.compare(password, faculty.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: faculty._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    });
    res.json({
      message: "Login successful",
      token,
      faculty: { id: faculty._id, name: faculty.name, email: faculty.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------- Attendance Routes (Protected) ----------
// Mark today's attendance for the logged-in faculty
app.post("/api/attendance/mark", auth, async (req, res) => {
  try {
    const status = req.body.status || "Present";
    if (!["Present", "Absent", "Leave"].includes(status)) {
      return res.status(400).json({ message: "status must be Present, Absent or Leave" });
    }
    const date = todayString();
    const record = await Attendance.create({ faculty: req.user._id, date, status });
    res.status(201).json({ message: "Attendance marked", attendance: record });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Attendance already marked for today" });
    }
    res.status(500).json({ message: err.message });
  }
});

// Get today's attendance (all faculty)
app.get("/api/attendance/today", auth, async (req, res) => {
  try {
    const date = todayString();
    const records = await Attendance.find({ date }).populate("faculty", "name email department");
    res.json({ date, count: records.length, attendance: records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Date-based filter: GET /api/attendance?date=2026-12-09
app.get("/api/attendance", auth, async (req, res) => {
  try {
    const { date } = req.query;
    if (!date || !isValidDate(date)) {
      return res.status(400).json({ message: "Provide a valid date as YYYY-MM-DD" });
    }
    const records = await Attendance.find({ date }).populate("faculty", "name email department");
    res.json({ date, count: records.length, attendance: records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------- Start ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
