const router = require("express").Router();
const connection = require("../../db");
const auth = require("../../middleware/auth");
const admin = require("../../middleware/admin");

// ყველა იუზერის ჩამონათვალი
router.get("/", auth, admin, async (req, res) => {
  try {
    const result = await connection.query("SELECT _id, email, full_name, phone_number, role FROM users");
    res.status(200).send(result.rows);
  } catch (err) {
    console.log('error')
    res.status(500).send({ message: "Server error" });
  }
});

// იუზერის წაშლა
router.delete("/:id", auth, admin, async (req, res) => {
  const userId = req.params.id;
  try {
    await connection.query("BEGIN");

    // Get user's email
    const { rows } = await connection.query(
      "SELECT email FROM users WHERE _id = $1",
      [userId]
    );

    if (rows.length === 0) {
      await connection.query("ROLLBACK");
      return res.status(404).send({ message: "User not found" });
    }

    const userEmail = rows[0].email;

    // Find all post_ids of this user
    const { rows: posts } = await connection.query(
      "SELECT _id FROM posts WHERE author_email = $1",
      [userEmail]
    );

    const postIds = posts.map(post => post._id);

    // Delete related work_experience
    await connection.query(
      "DELETE FROM work_experience WHERE post_id = ANY($1::int[])",
      [postIds]
    );

    // Delete related basic_data
    await connection.query(
      "DELETE FROM basic_data WHERE post_id = ANY($1::int[])",
      [postIds]
    );

    // Delete posts
    await connection.query(
      "DELETE FROM posts WHERE author_email = $1",
      [userEmail]
    );

    // Delete user
    await connection.query(
      "DELETE FROM users WHERE _id = $1",
      [userId]
    );

    // Commit transaction
    await connection.query("COMMIT");

    res.status(200).send({ message: "User and all related posts deleted" });
  } catch (err) {
    res.status(500).send({ message: "Server error" });
  }
});

// იუზერის რედაქტირება (მაგ. როლის შეცვლა ან სხვა)
router.put("/:id", auth, admin, async (req, res) => {
  const { full_name, phone_number, role } = req.body;
  try {
    await connection.query(
      "UPDATE users SET full_name = $1, phone_number = $2, role = $3 WHERE _id = $4",
      [full_name, phone_number, role, req.params.id]
    );
    res.status(200).send({ message: "User updated" });
  } catch (err) {
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;
