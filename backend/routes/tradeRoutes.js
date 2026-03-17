import express from "express";
import {
  createTrade,
  getTrades,
  updateTrade,
  deleteTrade
} from "../controllers/tradeController.js";

const router = express.Router();

router.post("/", createTrade);
router.get("/", getTrades);
router.put("/:id", updateTrade);
router.delete("/:id", deleteTrade);

export default router;
