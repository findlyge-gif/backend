const router = require("express").Router();
const connection = require("../../db");
const config = require('../../config/config')
router.get("/", async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).send({ message: "Invalid token" });

  const query = "UPDATE users SET is_verified = TRUE, token = NULL WHERE token = $1 RETURNING *";
  const { rows } = await connection.query(query, [token]);

  if (rows.length === 0) {
    return  res.status(400).send(`
      <!DOCTYPE html>
      <html lang="ka">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>ელფოსტის დადასტურება</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #ffe6e6;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          .container {
            background-color: white;
            padding: 30px 40px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 400px;
          }
          h1 {
            color: #d32f2f;
            margin-bottom: 20px;
          }
          p {
            font-size: 18px;
            color: #333;
          }
          a {
            display: inline-block;
            margin-top: 25px;
            padding: 10px 20px;
            background-color: #d32f2f;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
          }
          a:hover {
            background-color: #b71c1c;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>ვერიფიკაცია ვერ მოხერხდა</h1>
          <p>ტოკენი არასწორია ან ვადა გასულია.</p>
          <a href="${config.url_apis.front_url}">გახსენი მთავარი გვერდი</a>
        </div>
      </body>
      </html>
    `);
  }

  return res.send(`
      <!DOCTYPE html>
      <html lang="ka">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>ელფოსტის დადასტურება</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f0f9f5;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          .container {
            background-color: white;
            padding: 30px 40px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 400px;
          }
          h1 {
            color: #4CAF50;
            margin-bottom: 20px;
          }
          p {
            font-size: 18px;
            color: #333;
          }
          a {
            display: inline-block;
            margin-top: 25px;
            padding: 10px 20px;
            background-color: #4CAF50;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
          }
          a:hover {
            background-color: #45a049;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>ელფოსტა წარმატებით დადასტურდა!</h1>
          <p>მადლობთ რეგისტრაციისთვის. ახლა შეგიძლიათ გაიაროთ ავტორიზაცია.</p>
          <a href="${config.url_apis.front_url}login">შესვლა</a>
        </div>
      </body>
      </html>
    `);
});

module.exports = router;
