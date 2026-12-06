import { NextResponse } from "next/server";

const ML_API = process.env.ML_API_URL || "http://127.0.0.1:8000";

// POST /api/predict  → proxy to Python FastAPI
export async function POST(request) {
  try {
    const body = await request.json();

    const res = await fetch(`${ML_API}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json(
        { success: false, message: `ML API error: ${err}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({ success: true, ...data });
  } catch (err) {
    console.error("POST /api/predict:", err);
    if (err.code === "ECONNREFUSED" || err.cause?.code === "ECONNREFUSED") {
      return NextResponse.json(
        { success: false, message: "ML API is not running. Start it with: cd ml-model && uvicorn server:app --reload" },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, message: "Prediction server error" }, { status: 500 });
  }
}
