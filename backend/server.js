import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import tradeRoutes from "./routes/tradeRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/trades", tradeRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
