import "server-only";

/**
 * Site admins, by e-mail address: ADMIN_EMAILS (comma-separated), or else the REPORT_EMAIL address.
 * Admins can open /admin to see usage numbers.
 */
export function isAdmin(email: string | null | undefined) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS || process.env.REPORT_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
