const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
// sgMail.setDataResidency('eu');
// uncomment the above line if you are sending mail using a regional EU subuser

const sendEmail = (email, mailSubject, content) => {
    console.log(email, process.env.SENDGRID_API_KEY)
  sgMail.send({
    to: email, // Change to your recipient
    from: "findly.ge@gmail.com", // Change to your verified sender
    subject: "ანგარიშის ვერიფიკაცია",
    text: "and easy to do anywhere, even with Node.js",
    html: content,
  })  .then(() => {
    console.log('Email sent')
  })
  .catch((error) => {
    console.error(error)
  })
};


module.exports = sendEmail;