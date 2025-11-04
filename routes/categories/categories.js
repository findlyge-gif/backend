const router = require("express").Router();
const connection = require("../../db");

router.get("/", async (req, res) => {
  try {
    const result = await connection.query("SELECT * FROM categories");
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching categories");
  }
});

router.get("/popular-categories", async (req, res) => {
  try {
    const query = `
      SELECT 
        bd.category, 
        COUNT(*) AS total
      FROM 
        posts AS p
      JOIN 
        basic_data AS bd ON p._id = bd.post_id
      GROUP BY 
        bd.category
      ORDER BY 
        total DESC
      LIMIT 4
    `;

    const result = await connection.query(query);
    res.status(200).json({ data: result.rows });
  } catch (error) {
    console.error("Error fetching popular categories:", error);
    res.status(500).json({ error: "Failed to fetch popular categories" });
  }
});

module.exports = router;
