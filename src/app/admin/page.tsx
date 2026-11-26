import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { adminEmails, isAdmin } from "@/lib/admin";
import { weeklyStats } from "@/lib/weeklyReport";
import { formatDate } from "@/lib/time";
import { sendReportNow } from "@/app/actions/admin";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

const PERIODS = [7, 30, 90] as const;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const user = await requireUser("/admin");
  if (!isAdmin(user.email)) return <NotAdmin email={user.email} configured={adminEmails().length > 0} />;
  const { days: daysParam } = await searchParams;
  const days = PERIODS.find((d) => String(d) === daysParam) ?? 7;
  const s = await weeklyStats(new Date(), days);
  const label = days === 7 ? "this week" : `last ${days} days`;

  const sections: { title: string; rows: [string, string | number, string?][] }[] = [
    {
      title: "Users",
      rows: [
        ["Total accounts", s.users],
        [`New ${label}`, s.newUsers],
        [`Active ${label}`, s.activeUsers, "Unique users who logged in, rated, planned, saved or added a drill"],
      ],
    },
    {
      title: "Teams",
      rows: [
        ["Total teams", s.teams],
        [`New ${label}`, s.newTeams.length, s.newTeams.map((t) => `${t.name} (${t._count.memberships})`).join(", ")],
        ["Players / coaches", `${s.players} / ${s.coaches}`],
        [`New players ${label}`, s.newPlayers],
      ],
    },
    {
      title: "Invitations",
      rows: [
        [`Sent ${label}`, s.invitesSent],
        [`Accepted ${label}`, s.invitesAccepted],
        ["Still open (all time)", s.invitesOpen],
      ],
    },
    {
      title: "Practices",
      rows: [
        [`Practices ${label}`, s.practices],
        [`Ratings ${label}`, s.ratings, s.avgRating !== null ? `Average ${s.avgRating.toFixed(1)} of 4` : undefined],
      ],
    },
    {
      title: "Drills",
      rows: [
        ["Curated library", s.libraryDrills],
        ["Added by users", s.userDrills, `${s.newUserDrills} ${label}`],
      ],
    },
  ];

  const setup: [string, boolean, string][] = [
    ["REPORT_EMAIL", !!process.env.REPORT_EMAIL, process.env.REPORT_EMAIL ? `Report goes to ${process.env.REPORT_EMAIL}` : "Add your e-mail address in Vercel"],
    ["RESEND_API_KEY", !!process.env.RESEND_API_KEY, process.env.RESEND_API_KEY ? "E-mail sending is set up" : "Without it no e-mails are sent"],
    ["CRON_SECRET", !!process.env.CRON_SECRET, process.env.CRON_SECRET ? "The weekly job may run" : "Without it the weekly job refuses to run"],
  ];

  return (
    <div className="container-page max-w-4xl py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase text-ink-500">Admin</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Usage</h1>
          <p className="text-ink-500">
            {formatDate(s.since, "long")} – today
          </p>
        </div>
        <nav className="flex gap-1">
          {PERIODS.map((d) => (
            <Link key={d} href={`/admin?days=${d}`} className={d === days ? "btn-primary btn-sm" : "btn-secondary btn-sm"}>
              {d} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map((sec) => (
          <section key={sec.title} className="card p-5">
            <h2 className="mb-3 font-bold">{sec.title}</h2>
            <dl className="space-y-2">
              {sec.rows.map(([name, value, note]) => (
                <div key={name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-sm text-ink-700">{name}</dt>
                    <dd className="text-xl font-extrabold tabular-nums">{value}</dd>
                  </div>
                  {note && <p className="text-xs text-ink-500">{note}</p>}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <section className="card mt-6 p-5">
        <h2 className="font-bold">Weekly report e-mail</h2>
        <p className="mt-1 text-sm text-ink-500">Sent automatically every Monday at 07:00 UTC. These settings must be in Vercel:</p>
        <ul className="mt-3 space-y-1 text-sm">
          {setup.map(([name, ok, note]) => (
            <li key={name}>
              {ok ? "✅" : "❌"} <code className="font-semibold">{name}</code> <span className="text-ink-500">— {note}</span>
            </li>
          ))}
        </ul>
        <ActionForm action={sendReportNow} className="mt-4">
          <SubmitButton className="btn-secondary" pendingText="Sending…">Send report now</SubmitButton>
        </ActionForm>
      </section>
    </div>
  );
}

/** Shown to logged-in users who aren't admins. Reveals no numbers — only what's needed to set up admin access. */
function NotAdmin({ email, configured }: { email: string; configured: boolean }) {
  return (
    <div className="container-page max-w-xl py-16">
      <div className="card p-6">
        <h1 className="text-xl font-bold">Admin</h1>
        <p className="mt-2 text-sm text-ink-700">
          You&apos;re logged in as <strong>{email}</strong>, which isn&apos;t an admin account.
        </p>
        <p className="mt-2 text-sm text-ink-500">
          {configured
            ? "An admin address is set on the server, but it's a different address from the one you're logged in with."
            : "No admin address is set on the server yet: REPORT_EMAIL (or ADMIN_EMAILS) is missing, or the site hasn't been redeployed since it was added."}
        </p>
      </div>
    </div>
  );
}
