import "server-only";
import { db } from "./db";
import { appUrl, sendEmail } from "./email";
import { addMinutes, formatDate } from "./time";

const DAY = 24 * 60;

/** Usage numbers for the `days` days before `now`. Counts only — no names or e-mail addresses of users. */
export async function weeklyStats(now = new Date(), days = 7) {
  const since = addMinutes(now, -days * DAY);
  const week = { gte: since, lt: now };

  const [
    users, newUsers, logins, raters, planners, drillAuthors, savers,
    teams, newTeams, players, coaches, newPlayers,
    invitesSent, invitesAccepted, invitesOpen,
    practices, ratings, userDrills, newUserDrills, libraryDrills,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { createdAt: week } }),
    db.session.findMany({ where: { createdAt: week }, distinct: ["userId"], select: { userId: true } }),
    db.practiceRating.findMany({ where: { createdAt: week }, distinct: ["userId"], select: { userId: true } }),
    db.practicePlan.findMany({ where: { createdAt: week, authorId: { not: null } }, distinct: ["authorId"], select: { authorId: true } }),
    db.drill.findMany({ where: { createdAt: week, authorId: { not: null } }, distinct: ["authorId"], select: { authorId: true } }),
    db.personalSave.findMany({ where: { createdAt: week }, distinct: ["userId"], select: { userId: true } }),
    db.team.count(),
    db.team.findMany({ where: { createdAt: week }, select: { name: true, _count: { select: { memberships: true } } }, orderBy: { createdAt: "asc" } }),
    db.membership.count({ where: { role: "PLAYER" } }),
    db.membership.count({ where: { role: "COACH" } }),
    db.membership.count({ where: { role: "PLAYER", createdAt: week } }),
    db.teamInvite.count({ where: { createdAt: week } }),
    db.teamInvite.count({ where: { acceptedAt: week } }),
    db.teamInvite.count({ where: { acceptedAt: null } }),
    // Practice times are wall-clock times stored as UTC fields; a day's slack either way is fine for a weekly count.
    db.practicePlan.count({ where: { cancelled: false, startsAt: week } }),
    db.practiceRating.findMany({ where: { createdAt: week }, select: { rating: true } }),
    db.drill.count({ where: { authorId: { not: null } } }),
    db.drill.count({ where: { createdAt: week, authorId: { not: null } } }),
    db.drill.count({ where: { authorId: null } }),
  ]);

  const active = new Set([
    ...logins.map((r) => r.userId),
    ...raters.map((r) => r.userId),
    ...planners.map((r) => r.authorId!),
    ...drillAuthors.map((r) => r.authorId!),
    ...savers.map((r) => r.userId),
  ]);
  const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : null;

  return {
    since, now, days,
    users, newUsers, activeUsers: active.size,
    teams, newTeams, players, coaches, newPlayers,
    invitesSent, invitesAccepted, invitesOpen,
    practices, ratings: ratings.length, avgRating,
    userDrills, newUserDrills, libraryDrills,
  };
}

export function reportText(s: Awaited<ReturnType<typeof weeklyStats>>) {
  const period = `${formatDate(s.since, "long")} – ${formatDate(addMinutes(s.now, -DAY), "long")}`;
  const lines = [
    `Drillpin weekly report`,
    period,
    ``,
    `USERS`,
    `  Total accounts:          ${s.users}`,
    `  New this week:           ${s.newUsers}`,
    `  Active this week:        ${s.activeUsers}  (logged in, rated, planned, saved or added a drill)`,
    ``,
    `TEAMS`,
    `  Total teams:             ${s.teams}`,
    `  New this week:           ${s.newTeams.length}${s.newTeams.length ? "  — " + s.newTeams.map((t) => `${t.name} (${t._count.memberships})`).join(", ") : ""}`,
    `  Players / coaches:       ${s.players} / ${s.coaches}`,
    `  New players this week:   ${s.newPlayers}`,
    ``,
    `INVITATIONS`,
    `  Sent this week:          ${s.invitesSent}`,
    `  Accepted this week:      ${s.invitesAccepted}`,
    `  Still open (all time):   ${s.invitesOpen}`,
    ``,
    `PRACTICES`,
    `  Practices this week:     ${s.practices}`,
    `  Ratings given:           ${s.ratings}${s.avgRating !== null ? `  (average ${s.avgRating.toFixed(1)} of 4)` : ""}`,
    ``,
    `DRILLS`,
    `  Curated library:         ${s.libraryDrills}`,
    `  Added by users:          ${s.userDrills}  (${s.newUserDrills} this week)`,
    ``,
    `— Drillpin (${appUrl()})`,
  ];
  return lines.join("\n");
}

/** Builds the report and e-mails it to REPORT_EMAIL. Run weekly by the Vercel cron job in vercel.json. */
export async function sendWeeklyReport() {
  const to = process.env.REPORT_EMAIL;
  if (!to) return { sent: false, reason: "REPORT_EMAIL is not set" };
  const stats = await weeklyStats();
  const res = await sendEmail({ to, subject: `Drillpin weekly report — ${stats.newUsers} new users, ${stats.activeUsers} active`, text: reportText(stats) });
  return res.sent ? { sent: true } : { sent: false, reason: res.error ?? "E-mail could not be sent" };
}
