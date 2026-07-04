import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Visitor from "@/models/Visitor";
import { isValidPhone, requireFields } from "@/lib/validate";

// POST /api/visitors/checkin
export async function POST(req) {
  try {
    const body = await req.json();

    const missing = requireFields(body, ["name", "phone", "personToMeet", "purpose"]);
    if (missing.length > 0) {
      return NextResponse.json(
        { success: false, message: `Missing fields: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    if (!isValidPhone(body.phone)) {
      return NextResponse.json(
        { success: false, message: "Phone must be a 10 digit number" },
        { status: 400 }
      );
    }

    await connectDB();
    const visitor = await Visitor.create({
      name: body.name.trim(),
      phone: body.phone.trim(),
      personToMeet: body.personToMeet.trim(),
      purpose: body.purpose.trim(),
      checkInTime: new Date(),
      status: "Checked-In",
    });

    return NextResponse.json({ success: true, data: visitor }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to check in visitor", error: err.message },
      { status: 500 }
    );
  }
}
