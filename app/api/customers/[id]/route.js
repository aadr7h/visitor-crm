import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Customer from "@/models/Customer";
import { isValidEmail, isValidPhone } from "@/lib/validate";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const customer = await Customer.findById(params.id);
    if (!customer) {
      return NextResponse.json({ success: false, message: "Customer not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: customer });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch customer", error: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    const body = await req.json();

    if (body.email && !isValidEmail(body.email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    if (body.phone && !isValidPhone(body.phone)) {
      return NextResponse.json(
        { success: false, message: "Phone must be a 10 digit number" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Customer.findByIdAndUpdate(
      params.id,
      {
        ...(body.name && { name: body.name.trim() }),
        ...(body.email && { email: body.email.trim().toLowerCase() }),
        ...(body.phone && { phone: body.phone.trim() }),
        ...(body.company !== undefined && { company: body.company.trim() }),
        ...(body.status && { status: body.status }),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to update customer", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const deleted = await Customer.findByIdAndDelete(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: "Customer not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Customer deleted" });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to delete customer", error: err.message },
      { status: 500 }
    );
  }
}
