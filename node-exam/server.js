require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const Faculty = require("./models/Faculty");
const Attendance = require("./models/Attendance");
const auth = require("./middleware/auth");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

// Convert a date to YYYY-MM-DD format.
const getTodayDate = () => {
  return new Date().toISOString().slice(0, 10);
};

// Check YYYY-MM-DD date format.
const isValidDate = (date) => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date));
};

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Employee Attendance API is running."
  });
});

// Register a faculty account (use this once to create a login account).
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters."
      });
    }

    const existingFaculty = await Faculty.findOne({
      email: email.toLowerCase()
    });

    if (existingFaculty) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
    }

    const faculty = await Faculty.create({
      name,
      email,
      password
    });

    res.status(201).json({
      success: true,
      message: "Faculty registered successfully.",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed.",
      error: error.message
    });
  }
});

// Faculty login and JWT token generation.
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const faculty = await Faculty.findOne({
      email: email.toLowerCase()
    });

    if (!faculty) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const isPasswordCorrect = await faculty.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      { id: faculty._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.json({
      success: true,
      message: "Login successful.",
      token,
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed.",
      error: error.message
    });
  }
});

// Get the logged-in faculty profile. This route is protected.
app.get("/api/auth/profile", auth, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.facultyId).select("-password");

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found."
      });
    }

    res.json({
      success: true,
      faculty
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not get faculty profile.",
      error: error.message
    });
  }
});

// Mark attendance for the logged-in faculty.
app.post("/api/attendance/mark", auth, async (req, res) => {
  try {
    const status = req.body.status || "Present";

    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Present or Absent."
      });
    }

    const today = getTodayDate();

    const existingAttendance = await Attendance.findOne({
      faculty: req.facultyId,
      date: today
    });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been marked for today.",
        attendance: existingAttendance
      });
    }

    const attendance = await Attendance.create({
      faculty: req.facultyId,
      date: today,
      status
    });

    res.status(201).json({
      success: true,
      message: "Attendance marked successfully.",
      attendance
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been marked for today."
      });
    }

    res.status(500).json({
      success: false,
      message: "Could not mark attendance.",
      error: error.message
    });
  }
});

// Get today's attendance for the logged-in faculty.
app.get("/api/attendance/today", auth, async (req, res) => {
  try {
    const today = getTodayDate();

    const attendance = await Attendance.find({
      faculty: req.facultyId,
      date: today
    }).populate("faculty", "name email");

    res.json({
      success: true,
      date: today,
      count: attendance.length,
      attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not get today's attendance.",
      error: error.message
    });
  }
});

// Get attendance for a particular date using ?date=YYYY-MM-DD.
// If date is not provided, all attendance records for this faculty are returned.
app.get("/api/attendance", auth, async (req, res) => {
  try {
    const { date } = req.query;

    if (date && !isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use YYYY-MM-DD format."
      });
    }

    const filter = {
      faculty: req.facultyId
    };

    if (date) {
      filter.date = date;
    }

    const attendance = await Attendance.find(filter)
      .populate("faculty", "name email")
      .sort({ date: -1 });

    res.json({
      success: true,
      date: date || "All dates",
      count: attendance.length,
      attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not get attendance records.",
      error: error.message
    });
  }
});

// Connect MongoDB and start the server.
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });
