import "server-only";

/**
 * Site admins, by e-mail address: ADMIN_EMAILS (comma-separated), or else the REPORT_EMAIL address.
 * Admins can open /admin to see usage numbers.
 */
export function isAdmin(email: string | null | undefined) {
  return !!email && adminEmails().includes(email.trim().toLowerCase());
}

/** The admin addresses the server sees (quotes and spaces around values are ignored). */
export function adminEmails() {
  return (process.env.ADMIN_EMAILS || process.env.REPORT_EMAIL || "")
    .split(",")
    .map((e) => e.trim().replace(/^["']|["']$/g, "").trim().toLowerCase())
    .filter(Boolean);
}
