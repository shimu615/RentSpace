import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db, { saveDb } from "../db.js";
const router = Router();

router.post("/register", async (req,res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6)
    return res.status(400).json({message:"Name, valid email, and password (at least 6 characters) are required."});
  try {
    const hash = await bcrypt.hash(password, 10);
    const stmt = db.prepare("INSERT INTO users(name,email,password) VALUES(?,?,?)");
    stmt.run([name.trim(), email.trim().toLowerCase(), hash]); stmt.free(); saveDb();
    const id = db.exec("SELECT last_insert_rowid()")[0].values[0][0];
    const token = jwt.sign({id, name:name.trim(), email:email.trim().toLowerCase()}, process.env.JWT_SECRET || "dev-only-change-me", {expiresIn:"7d"});
    res.status(201).json({token,user:{id,name:name.trim(),email:email.trim().toLowerCase()}});
  } catch { res.status(409).json({message:"That email may already be registered."}); }
});
router.post("/login", async (req,res) => {
  const {email,password} = req.body || {};
  if (!email || !password) return res.status(400).json({message:"Email and password are required."});
  const stmt = db.prepare("SELECT * FROM users WHERE email=?"); stmt.bind([email.trim().toLowerCase()]);
  const user = stmt.step() ? stmt.getAsObject() : null; stmt.free();
  if (!user || !(await bcrypt.compare(password,user.password))) return res.status(401).json({message:"Incorrect email or password."});
  const token = jwt.sign({id:user.id,name:user.name,email:user.email}, process.env.JWT_SECRET || "dev-only-change-me", {expiresIn:"7d"});
  res.json({token,user:{id:user.id,name:user.name,email:user.email}});
});
export default router;
