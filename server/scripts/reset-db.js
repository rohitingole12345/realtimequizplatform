import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, "..", "src", "data", "db.json");

const emptyDb = {
  users: [],
  games: []
};

await fs.writeFile(dbPath, JSON.stringify(emptyDb, null, 2));
console.log("Database reset complete.");
