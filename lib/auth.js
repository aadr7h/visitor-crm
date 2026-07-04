import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// Assignment allows dummy/hardcoded credentials — kept simple on purpose.
const DUMMY_USER = {
  email: process.env.ADMIN_EMAIL || "admin@visitorcrm.com",
  password: process.env.ADMIN_PASSWORD || "Admin@123",
};

export function checkCredentials(email, password) {
  return email === DUMMY_USER.email && password === DUMMY_USER.password;
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}
