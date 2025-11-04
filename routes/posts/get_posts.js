const router = require("express").Router();
const connection = require("../../db");
const auth = require("../../middleware/auth");

router.get("/similar", async (req, res) => {
  const { category, exclude } = req.query;

  if (!category) {
    return res.status(400).json({ message: "Category is required" });
  }

  try {
    const query = `
      SELECT 
        p._id AS post_id,
        bd.city,
        bd.category,
        bd.salary,
        bd.work_rate,
        bd.experience
      FROM posts p
      JOIN basic_data bd ON p._id = bd.post_id
      WHERE bd.category = $1 AND p._id != $2
      ORDER BY p.created_at DESC
      LIMIT 3
    `;

    const { rows } = await connection.query(query, [category, exclude]);

    res.status(200).json({ data: rows });
  } catch (error) {
    console.error("Error fetching similar posts:", error);
    res.status(500).json({ message: "Failed to fetch similar posts" });
  }
});

router.get("/my-post", auth, async (req, res) => {
  try {
    const userEmail = req.user.email;
    console.log(userEmail)
    const query = `
      SELECT
        p._id AS post_id,
        p.author_email,
        p.author,
        p.created_at,
        bd.city,
        bd.salary,
        bd.category,
        bd.work_rate,
        bd.type_of_employment,
        bd.experience
      FROM posts AS p
      JOIN basic_data AS bd ON p._id = bd.post_id
      WHERE p.author_email = $1
      ORDER BY p.created_at DESC
    `;

    const { rows } = await connection.query(query, [userEmail]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "No posts found for this user" });
    }

    res.status(200).json({ data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch user's post" });
  }
});

// Get post by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid post ID format" });
    }
   // 1. გაზარდე ნახვების რაოდენობა
    await connection.query(
      "UPDATE posts SET views_count = COALESCE(views_count, 0) + 1 WHERE _id = $1",
      [id]
    );

    const query = `
      SELECT
          p._id AS post_id,
          p.author_email,
          p.author,
          p.created_at,
          p.views_count,
          p.phone_number,
          we.work_end,
          we.work_start,
          we.company_name,
          we.still_working,
          we.name_of_position,
          bd.city,
          bd.salary,
          bd.category,
          bd.work_rate,
          bd.type_of_employment,
          bd.experience
      FROM posts AS p
      LEFT JOIN work_experience AS we ON p._id = we.post_id
      JOIN basic_data AS bd ON p._id = bd.post_id
      WHERE p._id = $1
    `;

    const { rows } = await connection.query(query, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    const post = {
      post_id: rows[0].post_id,
      author_email: rows[0].author_email,
      phone_number: rows[0].phone_number,
      author: rows[0].author,
      created_at: rows[0].created_at,
      views_count: rows[0].views_count || 0,
      basic_data: {
        city: rows[0].city,
        salary: rows[0].salary,
        category: rows[0].category,
        work_rate: rows[0].work_rate,
        type_of_employment: rows[0].type_of_employment,
        experience: rows[0].experience
      },
      work_experience: []
    };

    rows.forEach(row => {
      if (row.work_start) {
        post.work_experience.push({
          work_end: row.work_end,
          work_start: row.work_start,
          company_name: row.company_name,
          still_working: row.still_working,
          name_of_position: row.name_of_position,
        });
      }
    });

    res.status(200).json(post);
  } catch (error) {
    console.error("Error fetching post by ID:", error);
    res.status(500).json({
      error: error.message || "An error occurred while fetching the post",
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      all,
      city,
      category,
      workRate,
      workEnvinroment,
      workStart,
      workEnd,
      salaryStart,
      salaryEnd,
      currency,
      experience
    } = req.query;

    const isAll = all === "true";
    const queryParams = [];
    let whereConditions = [];

    // ფილტრები
    if (city) {
      queryParams.push(city);
      whereConditions.push(`bd.city = $${queryParams.length}`);
    }

    if (category) {
      queryParams.push(category);
      whereConditions.push(`bd.category = $${queryParams.length}`);
    }

    if (workRate) {
      queryParams.push(workRate);
      whereConditions.push(`bd.work_rate = $${queryParams.length}`);
    }

    if (workEnvinroment) {
      queryParams.push(workEnvinroment);
      whereConditions.push(`bd.type_of_employment = $${queryParams.length}`);
    }

    if (experience) {
  queryParams.push(experience);
  whereConditions.push(`bd.experience = $${queryParams.length}`);
}

    if (workStart) {
      queryParams.push(workStart);
      whereConditions.push(`we.work_start >= $${queryParams.length}`);
    }

    if (workEnd) {
      queryParams.push(workEnd);
      whereConditions.push(`we.work_end <= $${queryParams.length}`);
    }

    if (salaryStart) {
      queryParams.push(salaryStart);
      whereConditions.push(`bd.salary >= $${queryParams.length}`);
    }

    if (salaryEnd) {
      queryParams.push(salaryEnd);
      whereConditions.push(`bd.salary <= $${queryParams.length}`);
    }

    if (currency) {
      queryParams.push(currency);
      whereConditions.push(`bd.currency = $${queryParams.length}`);
    }

    // მთავარ query-ს
    let query = `
      SELECT
          p._id AS post_id,
          p.author_email,
          p.author,
          p.created_at,
          we.work_end,
          we.work_start,
          we.company_name,
          we.still_working,
          we.name_of_position,
          bd.city,
          bd.salary,
          bd.category,
          bd.work_rate,
          bd.type_of_employment,
          bd.experience
      FROM
          posts AS p
      LEFT JOIN
          work_experience AS we
      ON
          p._id = we.post_id
      JOIN
          basic_data AS bd
      ON
          p._id = bd.post_id
    `;

    if (whereConditions.length > 0) {
      query += ` WHERE ` + whereConditions.join(" AND ");
    }

    query += ` ORDER BY p.created_at DESC`;

    if (!isAll) {
      const offset = (page - 1) * limit;
      queryParams.push(limit, offset);
      query += ` LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`;
    }

    const countQuery = `
    SELECT COUNT(*) AS total_count
    FROM posts AS p
    LEFT JOIN work_experience AS we ON p._id = we.post_id
    JOIN basic_data AS bd ON p._id = bd.post_id
    ${whereConditions.length > 0 ? `WHERE ` + whereConditions.join(" AND ") : ""}
  `;

    const [rowsResult, countResult] = await Promise.all([
      connection.query(query, queryParams),
      connection.query(countQuery, queryParams.slice(0, whereConditions.length)), // მხოლოდ ფილტრის პარამეტრები
    ]);

    const rows = rowsResult.rows;
    const totalCount = parseInt(countResult.rows[0].total_count, 10);

    const posts = rows.reduce((acc, row) => {
      const post =
        acc.find(p => p.post_id === row.post_id) ||
        acc[acc.push({
          post_id: row.post_id,
          author_email: row.author_email,
          author: row.author,
          created_at: row.created_at,
          basic_data: {
            city: row.city,
            salary: row.salary,
            category: row.category,
            work_rate: row.work_rate,
            type_of_employment: row.type_of_employment,
            experience: row.experience
          },
          work_experience: [],
        }) - 1];

      if (row.work_start) {
        post.work_experience.push({
          work_end: row.work_end,
          work_start: row.work_start,
          company_name: row.company_name,
          still_working: row.still_working,
          name_of_position: row.name_of_position,
        });
      }

      return acc;
    }, []);

    res.status(200).json({
      data: posts,
      pagination: isAll
        ? null
        : {
            page: Number(page),
            limit: Number(limit),
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message || "An error occurred while fetching posts",
    });
  }
});




module.exports = router;
