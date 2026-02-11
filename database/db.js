import Database from "better-sqlite3";

const db = new Database("./database/bookmarks.db");

console.log("Database connected!");

const createTableQuery = `
  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    category TEXT DEFAULT 'uncategorized'
  )
`;
db.exec(createTableQuery);
console.log("Table created/verified!");

const count = db.prepare("SELECT COUNT(*) as count FROM bookmarks").get();

if (count.count === 0) {
  const insert = db.prepare(`
    INSERT INTO bookmarks(title, url, category)
    VALUES (?, ?, ?)
    `);

  insert.run("Express Docs", "https://expressjs.com", "learning");
  insert.run("MDN", "https://developer.mozila.org", "reference");

  console.log("Initial bookmarks added");
}

export default db;
