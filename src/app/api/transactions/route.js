import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

const USE_SPRING = process.env.USE_SPRING_BACKEND === "true";
const SPRING_URL = process.env.SPRING_BACKEND_URL || "http://127.0.0.1:8080";

// GET  /api/transactions  → list (with optional ?limit=&page=&type=&fraud=)
export async function GET(request) {
  if (USE_SPRING) {
    try {
      const { searchParams } = new URL(request.url);
      const res = await fetch(`${SPRING_URL}/api/v1/transactions?${searchParams.toString()}`);
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      console.error("GET /api/transactions (Spring):", err);
      return NextResponse.json({ success: false, message: "Spring backend unavailable" }, { status: 503 });
    }
  }
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200);
    const page  = Math.max(parseInt(searchParams.get("page")  || "1"), 1);
    const type  = searchParams.get("type");
    const fraud = searchParams.get("fraud"); // "true" | "false"

    const filter = {};
    if (type)  filter.type    = type;
    if (fraud !== null && fraud !== undefined && fraud !== "")
      filter.isFraud = fraud === "true";

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({ success: true, transactions, total, page, limit });
  } catch (err) {
    console.error("GET /api/transactions:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

// POST /api/transactions  → save a completed simulation result
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const {
      type, step, amount,
      oldbalanceOrg, newbalanceOrig,
      oldbalanceDest, newbalanceDest,
      isFraud, fraudProbability, riskLevel, predictionLabel,
      balanceChange, destinationChange, amountRatio,
    } = body;

    const tx = await Transaction.create({
      transactionId:
        "TXN" +
        Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).substring(2, 6).toUpperCase(),
      type, step: Number(step), amount: Number(amount),
      oldbalanceOrg: Number(oldbalanceOrg),
      newbalanceOrig: Number(newbalanceOrig),
      oldbalanceDest: Number(oldbalanceDest),
      newbalanceDest: Number(newbalanceDest),
      isFraud, fraudProbability, riskLevel, predictionLabel,
      balanceChange, destinationChange, amountRatio,
    });

    return NextResponse.json({ success: true, transaction: tx }, { status: 201 });
  } catch (err) {
    console.error("POST /api/transactions:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
