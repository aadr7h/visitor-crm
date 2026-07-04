import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visitor from "@/models/Visitor";

// GET /api/visitors            -> all visitors (history)
// GET /api/visitors?status=Checked-In  -> only currently checked-in visitors
// GET /api/visitors?today=true -> only today's visitors
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const today = searchParams.get("today");

    let query = {};
    if (status) query.status = status;

    if (today === "true") {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      query.checkInTime = { $gte: startOfDay, $lte: endOfDay };
    }

    const visitors = await Visitor.find(query).sort({ checkInTime: -1 });
    return NextResponse.json({ success: true, data: visitors });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch visitors", error: err.message },
      { status: 500 }
    );
  }
}
