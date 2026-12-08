import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import stripeRoutes from "./routes/stripe.js"


const app = express();
app.use(cors({
    origin: "https://thetimeless.vercel.app", // your frontend URL
}));
app.use(express.json());


console.log(
  "MONGO_URL exists:",
  Boolean(process.env.MONGO_URL)
);

console.log(
  "MONGO_URL format:",
  process.env.MONGO_URL?.startsWith("mongodb+srv://")
);


mongoose
    .connect(process.env.MONGO_URL)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch((err) => {
        console.error("❌ MongoDB Connection Failed:", err.message);
    });

app.use("/user", userRoutes);
app.use("/admin", adminRoutes);
app.use("/products", productRoutes);
app.use("/order", stripeRoutes)
import path from "path";

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

//fixed cloud

// ---------------------- SERVER START --------------------------------

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
