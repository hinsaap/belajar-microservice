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

app.get("/products", async (req, res) => {
  try {
    logger.info("GET /products called");
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    logger.error("Error GET /products", { error });
    //console.error("ERROR GET PRODUCTS:", error);
    //console.error(error);
    res.status(500).json({ message: "Gagal mengambil data products" });
  }
});

app.post("/products", async (req, res) => {
  try {
    const { name, price } = req.body;

    const result = await pool.query(
      "INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *",
      [name, price]
    );

    res.status(201).json({
      message: "Product berhasil ditambahkan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan product" });
  }
});

const PORT = process.env.PORT || 3002;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Product Service jalan di http://localhost:${PORT}`);
  });
}

module.exports = app;