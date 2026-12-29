import { Router } from "express";
import db, { saveDb } from "../db.js";
import { auth } from "../middleware/auth.js";
const router = Router();
const fields = "l.id,l.title,l.description,l.location,l.rent,l.bedrooms,l.bathrooms,l.property_type,l.image_url,l.available_from,l.owner_id,l.created_at,u.name AS owner_name,u.email AS owner_email";
const valid = (b) => b.title?.trim() && b.description?.trim() && b.location?.trim() && Number(b.rent)>0 &&
  Number.isInteger(Number(b.bedrooms)) && Number.isInteger(Number(b.bathrooms)) && b.property_type?.trim();

router.get("/", (req,res) => {
  const {q="",type="",minRent="",maxRent="",bedrooms=""} = req.query;
  let sql = `SELECT ${fields} FROM listings l JOIN users u ON u.id=l.owner_id WHERE 1=1`;
  const params=[];
  if(q){sql+=" AND (l.title LIKE ? OR l.location LIKE ? OR l.description LIKE ?)";params.push(`%${q}%`,`%${q}%`,`%${q}%`);}
  if(type){sql+=" AND l.property_type=?";params.push(type);}
  if(minRent){sql+=" AND l.rent>=?";params.push(Number(minRent));}
  if(maxRent){sql+=" AND l.rent<=?";params.push(Number(maxRent));}
  if(bedrooms){sql+=" AND l.bedrooms>=?";params.push(Number(bedrooms));}
  sql+=" ORDER BY l.created_at DESC,l.id DESC";
  const stmt=db.prepare(sql); stmt.bind(params); const rows=[]; while(stmt.step()) rows.push(stmt.getAsObject()); stmt.free(); res.json(rows);
});
router.get("/:id",(req,res)=>{
  const stmt=db.prepare(`SELECT ${fields} FROM listings l JOIN users u ON u.id=l.owner_id WHERE l.id=?`);
  stmt.bind([Number(req.params.id)]); const row=stmt.step()?stmt.getAsObject():null; stmt.free();
  if(!row)return res.status(404).json({message:"Property not found."}); res.json(row);
});
router.post("/",auth,(req,res)=>{
  const b=req.body||{}; if(!valid(b))return res.status(400).json({message:"Please complete all required fields with a valid rent and room count."});
  const stmt=db.prepare(`INSERT INTO listings(title,description,location,rent,bedrooms,bathrooms,property_type,image_url,available_from,owner_id) VALUES(?,?,?,?,?,?,?,?,?,?)`);
  stmt.run([b.title.trim(),b.description.trim(),b.location.trim(),Number(b.rent),Number(b.bedrooms),Number(b.bathrooms),b.property_type,b.image_url||"",b.available_from||"",req.user.id]);stmt.free();saveDb();
  res.status(201).json({id:db.exec("SELECT last_insert_rowid()")[0].values[0][0],message:"Property published."});
});
router.put("/:id",auth,(req,res)=>{
  const b=req.body||{}; const id=Number(req.params.id);
  const check=db.prepare("SELECT owner_id FROM listings WHERE id=?");check.bind([id]);const row=check.step()?check.getAsObject():null;check.free();
  if(!row)return res.status(404).json({message:"Property not found."});
  if(row.owner_id!==req.user.id)return res.status(403).json({message:"Only the listing owner can edit this property."});
  if(!valid(b))return res.status(400).json({message:"Please complete all required fields."});
  const stmt=db.prepare(`UPDATE listings SET title=?,description=?,location=?,rent=?,bedrooms=?,bathrooms=?,property_type=?,image_url=?,available_from=? WHERE id=?`);
  stmt.run([b.title.trim(),b.description.trim(),b.location.trim(),Number(b.rent),Number(b.bedrooms),Number(b.bathrooms),b.property_type,b.image_url||"",b.available_from||"",id]);stmt.free();saveDb();res.json({message:"Property updated."});
});
router.delete("/:id",auth,(req,res)=>{
  const id=Number(req.params.id);const check=db.prepare("SELECT owner_id FROM listings WHERE id=?");check.bind([id]);const row=check.step()?check.getAsObject():null;check.free();
  if(!row)return res.status(404).json({message:"Property not found."});
  if(row.owner_id!==req.user.id)return res.status(403).json({message:"Only the listing owner can delete this property."});
  const stmt=db.prepare("DELETE FROM listings WHERE id=?");stmt.run([id]);stmt.free();saveDb();res.json({message:"Property deleted."});
});
export default router;
