const router = require("express").Router();
const connection = require("../../db");
const auth = require("../../middleware/auth");
const admin = require("../../middleware/admin");

// ყველა პოსტის სია (ავტორის ინფო + basic_data)
router.get("/", auth, admin, async (req, res) => {
  try {
    const result = await connection.query(`
      SELECT 
        p._id AS post_id,
        p.author_email,
        p.author,
        p.created_at,
        bd.city,
        bd.salary,
        bd.category,
        bd.work_rate,
        bd.type_of_employment
      FROM posts AS p
      JOIN basic_data AS bd ON p._id = bd.post_id
      ORDER BY p.created_at DESC
    `);
    console.log(result.rows)
    res.status(200).send(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Server error" });
  }
});

// პოსტის წაშლა (და მასთან დაკავშირებული ჩანაწერებისაც)
router.delete("/:id", auth, admin, async (req, res) => {
  const postId = req.params.id;

  try {
    await connection.query("BEGIN");

    await connection.query("DELETE FROM work_experience WHERE post_id = $1", [postId]);
    await connection.query("DELETE FROM basic_data WHERE post_id = $1", [postId]);
    await connection.query("DELETE FROM posts WHERE _id = $1", [postId]);

    await connection.query("COMMIT");

    res.status(200).send({ message: "Post deleted successfully" });
  } catch (err) {
    await connection.query("ROLLBACK");
    console.error(err);
    res.status(500).send({ message: "Server error" });
  }
});

// პოსტის რედაქტირება (საჭიროებისამებრ - მაგალითით basic_data)
router.put("/:id", auth, admin, async (req, res) => {
  const postId = req.params.id;
  const {
    city,
    salary,
    category,
    work_rate,
    type_of_employment,
  } = req.body;

  try {
    await connection.query(`
      UPDATE basic_data
      SET city = $1,
          salary = $2,
          category = $3,
          work_rate = $4,
          type_of_employment = $5
      WHERE post_id = $6
    `, [city, salary, category, work_rate, type_of_employment, postId]);

    res.status(200).send({ message: "Post updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;
