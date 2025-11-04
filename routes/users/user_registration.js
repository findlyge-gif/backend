const router = require("express").Router();
const bcrypt = require("bcryptjs");
const randomstring = require("randomstring");
const connection = require("../../db");
const sendEmail = require("../../middleware/sendgrid");
const config = require("../../config/config");

router.post("/", async (req, res) => {
  try {
    const { email, password, phone_number, full_name } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .send({ message: "Email and password are required." });
    }

    // Check if the email already exists
    const checkQuery = "SELECT * FROM users WHERE email = $1";
    const { rows } = await connection.query(checkQuery, [email]);

    if (rows.length > 0) {
      return res.status(409).send({ message: "Email already in use." });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const hashPassword = await bcrypt.hash(password, salt);

    // Generate verification token and send mail
    const randomToken = randomstring.generate();

    // Insert new user
    const insertQuery =
      "INSERT INTO users (email, password, phone_number, full_name, token) VALUES ($1, $2, $3, $4, $5) RETURNING _id;";
    await connection.query(insertQuery, [
      email,
      hashPassword,
      phone_number,
      full_name,
      randomToken,
    ]);
    let mailSubject = "Mail Verification";
    let content = `
  <div style="
    font-family: Arial, sans-serif; 
    background-color: #f9f9f9; 
    padding: 20px; 
    border-radius: 8px; 
    color: #333;
  ">
    <h2 style="color: #4CAF50;">გამარჯობა, ${full_name}!</h2>
    <p>გმადლობთ რეგისტრაციისთვის. გთხოვთ, დაადასტუროთ თქვენი ელ. ფოსტა ქვემოთ მოცემულ ღილაკზე დაწკაპუნებით:</p>
    <a href="${config.url_apis.server_url}api/mail-verification?token=${randomToken}" 
      style="
        display: inline-block; 
        padding: 12px 25px; 
        margin: 15px 0; 
        font-size: 16px; 
        color: white; 
        background-color: #4CAF50; 
        text-decoration: none; 
        border-radius: 5px;
      ">
      ელფოსტის დადასტურება
    </a>
    <p>თუ თქვენ არ დარეგისტრირებულხართ, გთხოვთ, უგულებელყოთ ეს ელ.წერილი.</p>
    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
    <p style="font-size: 12px; color: #999;">&copy; 2025 Findly.ge ყველა უფლება დაცულია.</p>
  </div>
`;

    sendEmail(email, mailSubject, content);
    res.status(201).send({
      message: "User successfully registered. Verification email sent.",
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).send({ message: "Internal Server Error." });
  }
});

module.exports = router;
