require("dotenv").config({
  path: process.env.NODE_ENV === "production" ? ".env.production" : ".env",
});

const ENV = process.env.NODE_ENV || "development";

const common = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || "defaultSecret",
  email: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
};

const db = {
  development: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl:false
  },
  production: {
    host: process.env.PG_HOST,
    port: Number(process.env.PG_PORT),
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    ssl: { rejectUnauthorized: false }, // საჭირო არის თუ პროდაქშენ DB სერტიფიკატს იყენებს
  },
};

const urlApis = {
  development: {
    front_url: process.env.FRONT_API,
    server_url: process.env.SERVER_API,
  },
  production: {
    front_url: process.env.FRONT_API,
    server_url: process.env.SERVER_API,
  },
};

module.exports = {
  env: ENV,
  ...common,
  db: db[ENV], // აბრუნებს შესაბამის DB კონფიგურაციას
  url_apis: urlApis[ENV],
};
