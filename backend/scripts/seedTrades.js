import "dotenv/config";
import mongoose from "mongoose";
import Trade from "../models/Trade.js";

function round2(n) {
  return Math.round(n * 100) / 100;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toYMD(d) {
  // Always use YYYY-MM-DD to match <input type="date"> values and the UI formatter.
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function randInt(minInclusive, maxInclusive) {
  return Math.floor(Math.random() * (maxInclusive - minInclusive + 1)) + minInclusive;
}

function randFloat(minInclusive, maxInclusive) {
  return Math.random() * (maxInclusive - minInclusive) + minInclusive;
}

function pick(arr, idx) {
  return arr[idx % arr.length];
}

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("Missing MONGO_URI. Ensure backend/.env exists and contains MONGO_URI=...");
  }

  if (mongoose.connection.readyState === 1) {
    // Already connected (unlikely for this standalone script).
  } else {
    await mongoose.connect(process.env.MONGO_URI);
  }

  const targetTotal = 100;
  const existingCount = await Trade.countDocuments({});
  if (existingCount >= targetTotal) {
    console.log(`Trades already have ${existingCount} docs; skipping (target is ${targetTotal}).`);
    return;
  }

  const toInsert = targetTotal - existingCount;

  // Limited repeated values make it easier to test equality filters.
  const purchaseParties = ["Agarwal", "Muthusamy", "Karthik", "Vinayak", "Shankar", "Ravi", "Suresh", "Prakash"];
  const saleParties = ["Muthusamy", "Agarwal", "Vinayak", "Girish", "Nagaraj", "Prakash", "Karthik", "Suresh"];
  const transportOptions = [
    "Lorry TN 33 CA 3585",
    "Lorry VE 8",
    "Lorry TN 22 BN 1040",
    "Lorry KA 05 AB 7781",
    "Lorry MH 12 CD 3344",
    "Lorry TS 09 EF 2020",
    "Transport: Self Pickup",
    "Lorry HR 26 PQ 8899",
    "Lorry AP 37 XY 1201",
    "Lorry KL 07 MN 5500",
  ];

  const start = new Date("2025-01-10T00:00:00.000Z");
  const end = new Date("2026-03-25T00:00:00.000Z");
  const totalDays = Math.max(1, Math.floor((end - start) / (1000 * 60 * 60 * 24)));

  const docs = [];

  for (let i = 0; i < toInsert; i++) {
    const tradeIdx = existingCount + i + 1;

    const purchaseOffsetDays = randInt(0, totalDays);
    const purchaseDateObj = addDays(start, purchaseOffsetDays);
    const saleOffsetDays = randInt(2, 25);
    const saleDateObj = addDays(purchaseDateObj, saleOffsetDays);

    const purchaseDate = toYMD(purchaseDateObj);
    const saleDate = toYMD(saleDateObj);

    const purchaseBillNoBase = (tradeIdx % 20) + 1; // repeated for easier filtering
    const saleBillNoBase = (tradeIdx % 25) + 1;

    const purchaseBillNo = tradeIdx % 3 === 0 ? String(purchaseBillNoBase * 10) : `PB-${purchaseBillNoBase}`;
    const saleBillNoSingle = tradeIdx % 3 === 0 ? `VE-${saleBillNoBase}` : `SB-${saleBillNoBase}`;

    // Some trades have multiple sale entries to exercise the table split logic.
    const saleRowCount = tradeIdx % 10 === 0 ? 3 : tradeIdx % 4 === 0 ? 2 : 1;
    const salePartyList = Array.from({ length: saleRowCount }, (_, k) => pick(saleParties, tradeIdx + k));
    const saleBillNoList = Array.from({ length: saleRowCount }, (_, k) => {
      const base = (saleBillNoBase + k) % 999;
      return saleRowCount > 1 ? `${saleBillNoSingle}-${base}` : saleBillNoSingle;
    });

    const purchaseParty = pick(purchaseParties, tradeIdx);
    const saleParty = salePartyList.join(" | ");
    const saleBillNo = saleBillNoList.join(" | ");

    const purchaseWeight = round2(randFloat(20, 220));
    const purchaseRate = round2(randFloat(38000, 65000));
    const purchaseAmount = round2(purchaseWeight * purchaseRate);

    // Let sale weight vary around purchase weight for profit/loss diversity.
    const saleWeight = round2(purchaseWeight * randFloat(0.75, 1.25));
    // Create some negative-profit cases by using a rate delta around purchaseRate.
    const saleRate = round2(purchaseRate * randFloat(0.90, 1.12));
    const saleAmount = round2(saleWeight * saleRate);

    const transport = pick(transportOptions, tradeIdx);

    docs.push({
      // legacy field used by backend sort
      date: purchaseDate,
      purchaseDate,
      saleDate,
      purchaseParty,
      purchaseBillNo,
      purchaseWeight,
      purchaseRate,
      purchaseAmount,
      saleParty,
      saleBillNo,
      saleWeight,
      saleRate,
      saleAmount,
      transport,
    });
  }

  await Trade.insertMany(docs);
  console.log(`Inserted ${docs.length} dummy trades (total will be ${existingCount + docs.length}).`);

  // Quick sanity output (first 3 docs)
  console.log("Sample inserted docs:");
  for (const d of docs.slice(0, 3)) {
    console.log({
      purchaseDate: d.purchaseDate,
      purchaseParty: d.purchaseParty,
      purchaseBillNo: d.purchaseBillNo,
      saleDate: d.saleDate,
      saleParty: d.saleParty,
      saleBillNo: d.saleBillNo,
      transport: d.transport,
      purchaseAmount: d.purchaseAmount,
      saleAmount: d.saleAmount,
    });
  }
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    // Ensure mongoose closes cleanly.
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  });

