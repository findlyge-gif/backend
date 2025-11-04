const connection = require("../db");

const admin = async (req, res, next) => {
  try {
    const { rows } = await connection.query(
      "SELECT role FROM users WHERE _id = $1",
      [req.user._id]
    );

    if (rows.length === 0 || rows[0].role !== "admin") {
      return res.status(403).send({ message: "Access denied. Admins only." });
    }

    next();
  } catch (err) {
    return res.status(500).send({ message: "Server error" });
  }
};
  module.exports = admin;
  