const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_REGEX.test(email.trim());
}

export function isValidPhone(phone) {
  return typeof phone === "string" && PHONE_REGEX.test(phone.trim());
}

export function requireFields(body, fields) {
  const missing = fields.filter((f) => {
    const val = body[f];
    return val === undefined || val === null || String(val).trim() === "";
  });
  return missing;
}
