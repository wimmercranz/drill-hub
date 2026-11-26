"use server";

import { requireUser } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";
import { sendWeeklyReport } from "@/lib/weeklyReport";
import type { FormState } from "./auth";

/** "Send report now" on /admin: sends the weekly report right away and says why if it can't. */
export async function sendReportNow(): Promise<FormState> {
  const user = await requireUser("/admin");
  if (!isAdmin(user.email)) return { error: "Only admins can do this." };
  const res = await sendWeeklyReport();
  return res.sent ? { success: `Report sent to ${process.env.REPORT_EMAIL}. Check your inbox (and spam folder).` } : { error: `Not sent: ${res.reason}` };
}
