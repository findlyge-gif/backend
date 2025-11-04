require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connection = require("./db"); // აქ ხდება db.js-ის იმპორტი
const config = require('./config/config')
const fs = require('fs');
const pg = require('pg');
const url = require('url');
// Route components
const user_registration_route = require("./routes/users/user_registration");
const user_login_route = require("./routes/users/user_login");
const user_data_route = require("./routes/users/user_data");
const create_post_route = require("./routes/posts/create_post");
const get_posts_route = require("./routes/posts/get_posts");
const get_categories_route = require("./routes/categories/categories");
const admin_users_route = require("./routes/admin/users");
const admin_posts_route = require("./routes/admin/posts");
const verify_route = require("./routes/verify/verify");
const user_recover_password = require('./routes/users/user_recover_password')
const user_reset_password = require('./routes/users/user_reset_password')
const auth_linkedin_route = require('./routes/auth/linkedin')
const contact_route = require('./routes/contact/contact')
// App Middlewares
const app = express();
app.use(express.json());
app.use(cors());



connection.connect((err) => {
  if (err) {
    console.log("Error connecting to the database:", err);
  } else {
    app.listen(config.port, () => {
      console.log(config)
      console.log(`🚀 Server is running on port ${config.port}`);
      console.log(`🌍 Environment: ${config.env}`);
    });
  }
});

// Routes
app.use("/api/registration", user_registration_route);
app.use("/api/login", user_login_route);
app.use("/api/user_data", user_data_route);
app.use("/api/create_post", create_post_route);
app.use("/api/get_posts", get_posts_route);
app.use("/api/get_categories", get_categories_route);
app.use("/api/admin/users", admin_users_route);
app.use("/api/admin/posts", admin_posts_route);
app.use("/api/mail-verification", verify_route);
app.use("/api/user_recover_password", user_recover_password);
app.use("/api/user_reset_password", user_reset_password);
app.use('/api/linkedin', auth_linkedin_route)
app.use('/api/contact', contact_route)