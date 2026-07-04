import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visitor from "@/models/Visitor";

// POST /api/visitors/checkout   body: { id: "<visitorId>" }
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.id) {
      return NextResponse.json(
        { success: false, message: "Visitor id is required" },
        { status: 400 }
      );
    }

    const visitor = await Visitor.findById(body.id);
    if (!visitor) {
      return NextResponse.json({ success: false, message: "Visitor not found" }, { status: 404 });
    }

    if (visitor.status === "Checked-Out") {
      return NextResponse.json(
        { success: false, message: "Visitor is already checked out" },
        { status: 409 }
      );
    }

    visitor.status = "Checked-Out";
    visitor.checkOutTime = new Date();
    await visitor.save();

    return NextResponse.json({ success: true, data: visitor });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to check out visitor", error: err.message },
      { status: 500 }
    );
  }
}
