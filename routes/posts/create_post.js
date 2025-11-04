const router = require("express").Router();
const connection = require("../../db");
const authMiddleware = require('../../middleware/auth')
router.post("/", authMiddleware, async (req, res) => {

  try {
    const data = req.body;

    // Input validation
    if (!data.author_email || !data.basic_data) {
      return res.status(400).send({ message: "Invalid input data" });
    }

    // Begin transaction
    await connection.query("BEGIN");

    // Fetch user from PostgreSQL using email
    const { rows } = await connection.query(
      "SELECT * FROM users WHERE email = $1",
      [data.author_email]
    );

    if (rows.length === 0) {
      await connection.query("ROLLBACK");
      return res.status(404).send({ message: "User not found" });
    }

    const user = rows[0]; // Get the first user (assuming email is unique)

    // Insert into `posts` table
    const postInsertQuery = `
      INSERT INTO posts (author_email, author, created_at,phone_number)
      VALUES ($1, $2, $3, $4)
      RETURNING _id;`;

    const postInsertValues = [
      data.author_email,
      user.full_name,
      new Date(),
      user.phone_number
    ];

    const { rows: postRows } = await connection.query(
      postInsertQuery,
      postInsertValues
    );

    const postId = postRows[0]._id;

    // Insert into `work_experience` table
    const workExperienceInsertQuery = `
      INSERT INTO work_experience (
        post_id, work_end, work_start, company_name, still_working, name_of_position
      )
      VALUES ($1, $2, $3, $4, $5, $6);`;

    for (const work of data.work_experience) {
      await connection.query(workExperienceInsertQuery, [
        postId,
        work.work_end,
        work.work_start,
        work.company_name,
        work.still_working,
        work.name_of_position,
      ]);
    }

    // Insert into `basic_data` table
    const basicDataInsertQuery = `
      INSERT INTO basic_data (
        post_id, city, salary, category, work_rate, type_of_employment, experience
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7);`;

    await connection.query(basicDataInsertQuery, [
      postId,
      data.basic_data.city,
      data.basic_data.salary,
      data.basic_data.category,
      data.basic_data.work_rate,
      data.basic_data.type_of_employment,
      data.basic_data.experience
    ]);

    // Commit transaction
    await connection.query("COMMIT");

    res
      .status(200)
      .send({ message: "Post added successfully", postId });
  } catch (error) {
    console.error("Error inserting post:", error);

    // Rollback transaction on error
    await connection.query("ROLLBACK");
    res.status(500).send({ message: "Failed to add post" });
  } finally {
  //  connection.release();
  }
});

module.exports = router;
