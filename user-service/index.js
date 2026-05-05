require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const morgan = require("morgan");
const logger = require("./logger");


const app = express();

app.use(cors());
app.use(express.json());

app.use(morgan("dev"));

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// GET USERS
app.get("/users", async (req, res) => {
  try {
    logger.info("GET /users called");
    const result = await pool.query("SELECT * FROM users ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    logger.error("Error GET /users", { error });
    res.status(500).json({ message: "Gagal mengambil data users" });
  }
});

app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    const result = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      [name, email]
    );

    res.status(201).json({
      message: "User berhasil ditambahkan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan user" });
  }
});

const PORT = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`User Service jalan di http://localhost:${PORT}`);
  });
}

module.exports = app;