import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

const USE_SPRING = process.env.USE_SPRING_BACKEND === "true";
const SPRING_URL = process.env.SPRING_BACKEND_URL || "http://127.0.0.1:8080";

export async function GET() {
  if (USE_SPRING) {
    try {
      const res = await fetch(`${SPRING_URL}/api/v1/alerts`);
      const data = await res.json();
      return NextResponse.json(data, { status: res.status });
    } catch (err) {
      return NextResponse.json({ success: false, message: "Spring backend unavailable" }, { status: 503 });
    }
  }
  try {
    await connectDB();
    const alerts = await Transaction.find({ isFraud: true })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return NextResponse.json({ success: true, alerts });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
