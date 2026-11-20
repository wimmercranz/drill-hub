import { sendWeeklyReport } from "@/lib/weeklyReport";

export const dynamic = "force-dynamic";

/** Called every Monday by Vercel Cron (see vercel.json); protected by CRON_SECRET like the rating reminders. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json(await sendWeeklyReport());
}
