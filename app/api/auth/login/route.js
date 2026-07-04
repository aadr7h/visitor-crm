import { NextResponse } from "next/server";
import { checkCredentials, signToken } from "@/lib/auth";
import { isValidEmail, requireFields } from "@/lib/validate";

export async function POST(req) {
  const body = await req.json();
  const missing = requireFields(body, ["email", "password"]);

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

  const isValid = checkCredentials(body.email, body.password);

  if (!isValid) {
    return NextResponse.json(
      { success: false, message: "Invalid email or password" },
      { status: 401 }
    );
  }

  const token = signToken({ email: body.email });

  const res = NextResponse.json({ success: true, message: "Login successful" });
  res.cookies.set("crm_token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 1 day
    path: "/",
  });

  return res;
}
