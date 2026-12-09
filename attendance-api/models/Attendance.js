const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: "Faculty", required: true },
    date: { type: String, required: true }, // format: YYYY-MM-DD
    status: { type: String, enum: ["Present", "Absent", "Leave"], default: "Present" },
    checkInTime: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One attendance record per faculty per day
attendanceSchema.index({ faculty: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
