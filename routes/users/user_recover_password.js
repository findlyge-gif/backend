const router = require("express").Router();
const connection = require("../../db");
const sendEmail = require("../../middleware/sendgrid");
const randomstring = require("randomstring");
const config = require("../../config/config");

router.post("/", async (req, res) => {
  try {
    const { email } = req.body;

    // შეამოწმეთ, არსებობს თუ არა მომხმარებელი ასეთი ელფოსტით
    const userQuery = "SELECT _id FROM users WHERE email = $1";
    const { rows } = await connection.query(userQuery, [email]);

    if (rows.length === 0) {
      // უსაფრთხოების მიზნით, არ უნდა მიუთითოთ, არსებობს თუ არა მომხმარებელი
      return res.status(200).send({
        message: "თუ ელფოსტა სისტემაში არსებობს, პაროლის აღდგენის ბმული გაიგზავნება.",
      });
    }

    const user = rows[0];

    // შექმენით უნიკალური ტოკენი
    const resetToken = randomstring.generate(30);
    const expiresAt = new Date(Date.now() + 3600000); // ტოკენი ვალიდურია 1 საათის განმავლობაში

    // განაახლეთ მომხმარებლის ჩანაწერი ტოკენით და ვალიდურობის ვადით
    const updateQuery = "UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE _id = $3";
    await connection.query(updateQuery, [resetToken, expiresAt, user._id]);

    // გაუგზავნეთ ელფოსტა პაროლის აღდგენის ბმულით
    const mailSubject = "პაროლის აღდგენა";
    const content = `
      <p>პაროლის აღსადგენად დააჭირეთ ქვემოთ მოცემულ ბმულს:</p>
      <a href="${config.url_apis.front_url}/reset-password?token=${resetToken}">პაროლის აღდგენა</a>
    `;

    await sendEmail(email, mailSubject, content);

    res.status(200).send({
      message: "თუ ელფოსტა სისტემაში არსებობს, პაროლის აღდგენის ბმული გაიგზავნება.",
    });
  } catch (error) {
    console.error("Error during forgot password process:", error);
    res.status(500).send({ message: "სერვერის შეცდომა." });
  }
});


module.exports = router;
