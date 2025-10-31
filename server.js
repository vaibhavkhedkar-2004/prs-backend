import express from "express";
import mysql from "mysql2";
import cors from "cors";

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

//  Database Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "dbms@1234@1234", // apna MySQL password yahan daalna agar set kiya ho
  database: "product_reviews",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err);
  } else {
    console.log("✅ Connected to MySQL database!");
    createTable();
  }
});

//Create Table if not exists
const createTable = () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS product_review (
      review_id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL DEFAULT 1,
      user_id INT DEFAULT 1,
      username VARCHAR(255) NOT NULL,
      rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      review_text VARCHAR(1000),
      review_date DATE DEFAULT (CURRENT_TIMESTAMP),
      status ENUM('Visible', 'Hidden', 'Reported') DEFAULT 'Visible',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;
  db.query(createTableQuery, (err) => {
    if (err) {
      console.error("❌ Error creating table:", err);
    } else {
      console.log("✅ Table 'product_review' ready!");
    }
  });
};

// Routes

// GET all reviews
app.get("/api/reviews", (req, res) => {
  const sql = "SELECT * FROM product_review ORDER BY created_at DESC";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error fetching reviews:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// POST new review
app.post("/api/reviews", (req, res) => {
  const { username, review_text, rating } = req.body;
  if (!username || !rating) {
    return res.status(400).json({ error: "Username and rating required" });
  }

  const sql = `
    INSERT INTO product_review (product_id, user_id, username, review_text, rating)
    VALUES (1, 1, ?, ?, ?)
  `;
  db.query(sql, [username, review_text, rating], (err, result) => {
    if (err) {
      console.error("❌ Error inserting review:", err);
      return res.status(500).json({ error: "Insert failed" });
    }
    res.json({ message: "✅ Review added successfully!" });
  });
});

// PUT update review
app.put("/api/reviews/:id", (req, res) => {
  const { id } = req.params;
  const { review_text, rating, status } = req.body;
  const sql = `
    UPDATE product_review
    SET review_text = ?, rating = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE review_id = ?
  `;
  db.query(sql, [review_text, rating, status, id], (err, result) => {
    if (err) {
      console.error("❌ Error updating review:", err);
      return res.status(500).json({ error: "Update failed" });
    }
    res.json({ message: "✅ Review updated successfully!" });
  });
});

// DELETE review
app.delete("/api/reviews/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM product_review WHERE review_id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting review:", err);
      return res.status(500).json({ error: "Delete failed" });
    }
    res.json({ message: "🗑️ Review deleted successfully!" });
  });
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
