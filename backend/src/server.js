import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import listingRoutes from "./routes/listings.js";
import "./db.js";

const app=express();
app.use(cors({origin:"http://localhost:5173"}));
app.use(express.json({limit:"1mb"}));
app.get("/api/health",(_,res)=>res.json({status:"ok",app:"RentSpace API"}));
app.use("/api/auth",authRoutes);
app.use("/api/listings",listingRoutes);
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:"Unexpected server error."});});
const port=process.env.PORT||5000;
app.listen(port,()=>console.log(`RentSpace API running at http://localhost:${port}`));
