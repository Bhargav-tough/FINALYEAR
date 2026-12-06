import { NextResponse } from "next/server";

const ML_API = process.env.ML_API_URL || "http://127.0.0.1:8000";

export async function GET() {
  try {
    const res = await fetch(`${ML_API}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return NextResponse.json({ ok: false });
    const data = await res.json();
    return NextResponse.json({ ok: true, ...data });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
