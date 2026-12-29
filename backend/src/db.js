import initSqlJs from "sql.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, "../data");
const dbFile = path.join(dataDir, "rentspace.sqlite");
fs.mkdirSync(dataDir, { recursive: true });

const SQL = await initSqlJs();
const db = fs.existsSync(dbFile) ? new SQL.Database(fs.readFileSync(dbFile)) : new SQL.Database();

db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);
db.run(`CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  rent REAL NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  property_type TEXT NOT NULL,
  image_url TEXT,
  available_from TEXT,
  owner_id INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(owner_id) REFERENCES users(id)
)`);

const count = db.exec("SELECT COUNT(*) AS n FROM listings")[0].values[0][0];
if (count === 0) {
  const demoUser = db.prepare("INSERT OR IGNORE INTO users(name,email,password) VALUES(?,?,?)");
  demoUser.run(["RentSpace Demo", "demo@rentspace.local", "$2a$10$7EqJtq98hPqEX7fNZaFWoO5u6wV5c5h7r5f5QyZx6jXqX1J6xq6eK"]); // demo account is illustrative; register your own account
  demoUser.free();
  const userId = db.exec("SELECT id FROM users WHERE email='demo@rentspace.local'")[0].values[0][0];
  const insert = db.prepare(`INSERT INTO listings(title,description,location,rent,bedrooms,bathrooms,property_type,image_url,available_from,owner_id)
    VALUES(?,?,?,?,?,?,?,?,?,?)`);
  const samples = [
    ["Sunny 2-bedroom apartment","Bright apartment with balcony, natural light, and nearby shops. Ideal for a small family.","Zindabazar, Sylhet",18000,2,2,"Apartment","https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200","2027-01-01"],
    ["Family house with garden","Peaceful family home with a small garden and dedicated parking.","Amberkhana, Sylhet",26000,3,2,"House","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200","2027-01-15"],
    ["Modern studio near campus","Compact furnished studio with workspace and secure entry.","Shibganj, Sylhet",12000,1,1,"Studio","https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200","2027-01-05"],
    ["Spacious 3-bedroom flat","Well-maintained flat with a large living room and lift access.","Uposhohor, Sylhet",22000,3,2,"Apartment","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200","2027-02-01"]
  ];
  for (const s of samples) insert.run([...s,userId]);
  insert.free();
}
export function saveDb() { fs.writeFileSync(dbFile, Buffer.from(db.export())); }
export default db;
