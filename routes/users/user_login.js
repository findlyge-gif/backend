const router = require("express").Router();
const Joi = require("joi");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const connection = require("../../db");

router.post("/", async (req, res) => {
  try {
    const { error } = validate(req.body);
    if (error) {
      return res.status(400).send({ message: error.details[0].message });
    }
    const { email, password } = req.body;

    // Query the user by email from PostgreSQL
    const result = await connection.query(
      "SELECT _id, email, password, full_name, phone_number,is_verified, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).send({ message: "არასწორია იმეილი ან პაროლი" });
    }

    const user = result.rows[0];

    // Compare the provided password with the stored hashed password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).send({ message: "არასწორია იმეილი ან პაროლი" });
    }

    if (!user.is_verified) {
    return res.status(403).send({ message: 'Please verify your email before logging in.' });
  }

    // Generate a JWT token
    const token = jwt.sign(
      { _id: user._id, role: user.role,email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const user_data = {
      email: user.email,
      full_name: user.full_name,
      phone_number: user.phone_number,
    };

    res.status(200).send({
      token,
      data: user_data,
      message: "თქვენ წარმატებით გაიარეთ ავტორიზაცია",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Internal server Error" });
  }
});

const validate = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().label("email"),
    password: Joi.string().required().label("password"),
  });
  return schema.validate(data);
};

module.exports = router;
