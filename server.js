import express from "express";
import { bookmarks, nextId } from "./data/data.js";
import fs from "fs";

const app = express();
app.use(express.json());
app.use(express.static("public"));
const PORT = 3000;
let currentId = nextId;

function saveBookmarks() {
  const data = `
  export const bookmarks = ${JSON.stringify(bookmarks, null, 2)};
  export let nextId = ${currentId};`;
  fs.writeFileSync("./data/data.js", data, "utf-8");
}

app.get("/api/bookmarks", (req, res) => {
  res.send(bookmarks);
});

app.get("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const bookmark = bookmarks.find((item) => item.id === id);
  if (!bookmark) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  res.send(bookmark);
});

app.post("/api/bookmarks", (req, res) => {
  const { title, url, category } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: "Title and URL are required" });
  }

  const newBookmark = {
    id: currentId++,
    title: title,
    url: url,
    category: category || "uncategorized",
  };

  bookmarks.push(newBookmark);
  saveBookmarks();
  res.status(201).json(newBookmark);
});

app.delete("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const index = bookmarks.findIndex((bookmark) => bookmark.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  bookmarks.splice(index, 1);
  saveBookmarks();
  res.status(204).send();
});

app.put("/api/bookmarks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, url, category } = req.body;

  const index = bookmarks.findIndex((bookmark) => bookmark.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Bookmark not found" });
  }

  bookmarks[index] = {
    id: id,
    title: title || bookmarks[index].title,
    url: url || bookmarks[index].url,
    category: category || bookmarks[index].category,
  };

  saveBookmarks();
  res.json(bookmarks[index]);
});

app.listen(PORT, () => {
  console.log(`Server is ALIVE at http://localhost:${PORT}`);
});
