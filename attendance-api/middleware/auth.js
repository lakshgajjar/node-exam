const jwt = require("jsonwebtoken");
const Faculty = require("../models/Faculty");

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const faculty = await Faculty.findById(decoded.id).select("-password");
    if (!faculty) return res.status(401).json({ message: "Faculty not found" });

    req.user = faculty;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
