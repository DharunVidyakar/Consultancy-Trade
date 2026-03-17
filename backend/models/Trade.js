import mongoose from "mongoose";

const tradeSchema = new mongoose.Schema({
  date: { type: String }, // kept for backward compatibility
  purchaseDate: { type: String },
  saleDate: { type: String },
  purchaseParty: { type: String, required: true },
  purchaseBillNo: { type: String, required: true },
  purchaseWeight: { type: Number, required: true },
  purchaseRate: { type: Number, required: true },
  purchaseAmount: { type: Number, required: true },

  saleParty: { type: String, required: true },
  saleBillNo: { type: String, required: true },
  saleWeight: { type: Number, required: true },
  saleRate: { type: Number, required: true },
  saleAmount: { type: Number, required: true },

  transport: { type: String }
}, { timestamps: true });

export default mongoose.model("Trade", tradeSchema);
