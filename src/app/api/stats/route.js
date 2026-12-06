import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

// GET /api/stats  → dashboard aggregate stats
export async function GET() {
  try {
    await connectDB();

    const total      = await Transaction.countDocuments();
    const fraudCount = await Transaction.countDocuments({ isFraud: true });
    const legit      = total - fraudCount;
    const rate       = total > 0 ? ((fraudCount / total) * 100).toFixed(1) : "0.0";

    // Type distribution
    const typeDist = await Transaction.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 }, fraudCount: { $sum: { $cond: ["$isFraud", 1, 0] } } } },
      { $sort: { count: -1 } },
    ]);

    // Last 10 fraud transactions for recent alerts
    const recentFraud = await Transaction.find({ isFraud: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Last 10 all transactions for recent activity
    const recentActivity = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Risk level distribution
    const riskDist = await Transaction.aggregate([
      { $group: { _id: "$riskLevel", count: { $sum: 1 } } },
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        total, fraudCount, legit, rate,
        typeDist, riskDist,
        recentFraud, recentActivity,
      },
    });
  } catch (err) {
    console.error("GET /api/stats:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
