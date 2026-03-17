import Trade from "../models/Trade.js";

// CREATE
export const createTrade = async (req, res) => {
  try {
    const trade = await Trade.create(req.body);
    res.status(201).json(trade);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// READ
export const getTrades = async (req, res) => {
  const filters = req.query;
  const trades = await Trade.find(filters).sort({ date: -1 });
  res.json(trades);
};

// UPDATE
export const updateTrade = async (req, res) => {
  const updated = await Trade.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
};

// DELETE
export const deleteTrade = async (req, res) => {
  await Trade.findByIdAndDelete(req.params.id);
  res.json({ message: "Trade deleted" });
};
