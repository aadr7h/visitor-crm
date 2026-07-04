import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Customer from "@/models/Customer";
import { isValidEmail, isValidPhone, requireFields } from "@/lib/validate";

// GET /api/customers?search=xyz  -> search by name or company
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { company: { $regex: search, $options: "i" } },
        ],
      };
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: customers });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch customers", error: err.message },
      { status: 500 }
    );
  }
}

// POST /api/customers -> create new customer
export async function POST(req) {
  try {
    const body = await req.json();

    const missing = requireFields(body, ["name", "email", "phone"]);
    if (missing.length > 0) {
      return NextResponse.json(
        { success: false, message: `Missing fields: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    if (!isValidEmail(body.email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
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
    const customer = await Customer.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone.trim(),
      company: body.company?.trim() || "",
      status: body.status === "Inactive" ? "Inactive" : "Active",
    });

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json(
        { success: false, message: "A customer with this email already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to create customer", error: err.message },
      { status: 500 }
    );
  }
}
