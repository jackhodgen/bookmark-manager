import express from "express";
import db from "./database/db.js";
import fs from "fs";

const app = express();
app.use(express.json());
app.use(express.static("public"));
const PORT = 3000;

app.get("/api/bookmarks", (req, res) => {
  const bookmarks = db.prepare("SELECT * FROM bookmarks").all();
  res.json(bookmarks);
});

app.get("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const bookmark = db.prepare("SELECT * FROM bookmarks WHERE id=?").get(id);

  if (!bookmark) {
    res.status(404).json({ error: "Bookmark not found" });
  }
  res.send(bookmark);
});

app.post("/api/bookmarks", (req, res) => {
  const { title, url, category } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: "Title and URL are required" });
  }

  const insert = db.prepare(`
      INSERT INTO bookmarks (title, url, category)
      VALUES (?, ?, ?)
      `);

  const result = insert.run(title, url, category || "uncategorized");

  const newBookmark = db
    .prepare("SELECT * FROM bookmarks WHERE id=?")
    .get(result.lastInsertRowid);

  res.status(201).json(newBookmark);
});

app.delete("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const deleteStmt = db.prepare("DELETE FROM bookmarks WHERE id = ?");
  const result = deleteStmt.run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  res.status(204).send();
});

app.put("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, url, category } = req.body;

  const bookmark = db.prepare("SELECT * FROM bookmarks WHERE id=?").get(id);

  if (!bookmark) {
    res.status(404).json({ error: "Bookmark not found" });
  }

  const update = db.prepare(`
    UPDATE bookmarks
    SET title = ?, url = ?, category = ?
    WHERE id = ?
    `);

  update.run(
    title || bookmark.title,
    url || bookmark.url,
    category || bookmark.category,
    id,
  );

  const updatedBookmark = db
    .prepare(`SELECT * FROM bookmarks WHERE id=?`)
    .get(id);

  res.json(updatedBookmark);
});

app.listen(PORT, () => {
  console.log(`Server is ALIVE at http://localhost:${PORT}`);
});
