import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Customer from "@/models/Customer";
import Visitor from "@/models/Visitor";

export async function GET() {
  try {
    await connectDB();

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const [totalCustomers, activeCustomers, visitorsToday, checkedInVisitors] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ status: "Active" }),
      Visitor.countDocuments({ checkInTime: { $gte: startOfDay, $lte: endOfDay } }),
      Visitor.countDocuments({ status: "Checked-In" }),
    ]);

    return NextResponse.json({
      success: true,
      data: { totalCustomers, activeCustomers, visitorsToday, checkedInVisitors },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch stats", error: err.message },
      { status: 500 }
    );
  }
}
