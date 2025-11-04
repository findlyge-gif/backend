const router = require("express").Router();
const sendEmail = require("../../middleware/sendgrid");


router.post("/", async (req, res) => {
 const { name, email, subject, message } = req.body;
console.log(name,email,subject,message)
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'ყველა ველი სავალდებულოა.' });
  }

  try {
    const mailOptions = {
      from: email,
      to: 'mamasakhlisidaviti@gmail.com',
      subject: `Contact Bot - ${subject}`,
      text: `
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f4f7fa; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); padding: 20px;">
          <h2 style="text-align: center; color: #4CAF50;">📝 ახალი შეტყობინება</h2>
          
          <div style="margin-bottom: 20px; font-size: 16px; color: #555;">
            <strong style="color: #333;">სახელი:</strong> ${name}
          </div>
          
          <div style="margin-bottom: 20px; font-size: 16px; color: #555;">
            <strong style="color: #333;">ელ.ფოსტა:</strong> ${email}
          </div>

          <div style="margin-bottom: 20px; font-size: 16px; color: #555;">
            <strong style="color: #333;">საკითხი:</strong> ${subject}
          </div>

          <div style="margin-bottom: 20px; font-size: 16px; color: #555;">
            <strong style="color: #333;">შეტყობინება:</strong>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-top: 10px; font-style: italic;">
              ${message}
            </div>
          </div>

          <div style="margin-top: 30px; text-align: center; color: #777; font-size: 14px;">
            <p>ეს არის ავტომატური შეტყობინება, გთხოვთ არ უპასუხოთ.</p>
          </div>
        </div>
      </body>
    </html>
  `,
    };

    await sendEmail(mailOptions.to, mailOptions.subject,mailOptions.text);

    return res.status(200).json({ message: 'წარმატებით გაიგზავნა' });
  } catch (error) {
    console.error('Შეტყობინების გაგზავნის შეცდომა:', error);
    return res.status(500).json({ error: 'Შეტყობინება ვერ გაიგზავნა' });
  }
});

module.exports = router;
