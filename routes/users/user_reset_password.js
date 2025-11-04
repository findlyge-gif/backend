// reset-password
const router = require("express").Router();
const connection = require("../../db");
const bcrypt = require("bcryptjs");

router.post("/", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).send({ message: "ტოკენი და ახალი პაროლი სავალდებულოა." });
    }

    // 1. მომხმარებლის მოძიება ვალიდური ტოკენით, რომლის ვადაც არ გასულა
    const userQuery = "SELECT _id FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()";
    const { rows } = await connection.query(userQuery, [token]);

    if (rows.length === 0) {
      return res.status(400).send({ message: "არასწორი ან ვადაგასული ტოკენი." });
    }

    const user = rows[0];

    // 2. ახალი პაროლის დაჰეშვა
    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const hashNewPassword = await bcrypt.hash(newPassword, salt);

    // 3. პაროლის განახლება და ტოკენის წაშლა მონაცემთა ბაზაში
    const updateQuery = "UPDATE users SET password = $1, reset_token = NULL, reset_token_expires = NULL WHERE _id = $2";
    await connection.query(updateQuery, [hashNewPassword, user._id]);

    res.status(200).send({ message: "პაროლი წარმატებით შეიცვალა." });
  } catch (error) {
    console.error("Error during password reset:", error);
    res.status(500).send({ message: "სერვერის შეცდომა." });
  }
});

module.exports = router;