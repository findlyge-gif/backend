const router = require("express").Router();
const jwt = require("jsonwebtoken");
const connection = require("../../db");

router.post("/", async (req, res) => {
  try {
    const { token, email } = req.body;
    const user = jwt.verify(token, process.env.JWT_SECRET, (err, res) => {
      if (err) {
        return "token expired";
      }
      return res;
    });
    if (user == "token expired") {
      return res.send({ status: "Error", data: "Token Expired" });
    }

    // Query the user by email from PostgreSQL
    const result = await connection.query(
      "SELECT _id, email, full_name, phone_number FROM users WHERE email = $1",
      [email]
    );
    if (result.rows.length === 0) {
      return res
        .status(401)
        .send({ message: "ესეთი მომხმარებელი არ არსებობს" });
    }
    res.send({ data: result.rows[0], message: "OK" });
  } catch (err) {
    res.status(500).send({ message: "Internal server Error" });
  }
});

module.exports = router;
