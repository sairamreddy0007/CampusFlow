import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  FileCheck2,
  Layers,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME_ROUTES } from "../../utils/constants";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Explainable Priority Rules",
    desc: "Deterministic rule engine classifies Critical safety hazards, High utility outages, Medium repairs, and Low inquiries—always showing the exact rule triggered.",
  },
  {
    icon: Clock,
    title: "SLA Auto-Escalation",
    desc: "Every ticket carries a target SLA deadline. Breaches automatically flag overdue alerts and log immutable escalation history for administrators.",
  },
  {
    icon: FileCheck2,
    title: "7-State Audit Timeline",
    desc: "Track every handoff from Submitted, Under Review, Assigned, and In Progress through Approved, Rejected, or Resolved with timestamps and actors.",
  },
  {
    icon: Lock,
    title: "Role-Isolated Internal Notes",
    desc: "Department staff and admins can log internal maintenance remarks that stay strictly hidden from students at the API layer.",
  },
  {
    icon: BarChart3,
    title: "Live MySQL Analytics",
    desc: "Interactive Recharts dashboards display real resolution times, category breakdowns, monthly trends, and department performance.",
  },
  {
    icon: Bell,
    title: "Instant Status Notifications",
    desc: "Students get alerted on every status change or assignment, while staff receive instant notifications for newly assigned tasks.",
  },
];

const PORTALS = [
  {
    badge: "For Students",
    title: "Transparent Self-Service",
    accent: "border-t-indigo-600",
    points: [
      "Submit hostel, leave, outing, club & department requests in 30 seconds",
      "Preview rule-based priority before submitting",
      "Upload supporting documents (PDF, images, DOCX)",
      "Appeal & reopen rejected requests with justification",
    ],
  },
  {
    badge: "For Administrators",
    title: "Campus Control Tower",
    accent: "border-t-purple-600",
    points: [
      "Filter all campus requests by category, priority, status, date & SLA breach",
      "Approve, reject with reason, or assign to specific departments & staff",
      "Monitor overdue escalations with one-click SLA scans",
      "Explore live Recharts performance & turnaround analytics",
    ],
  },
  {
    badge: "For Department & Hostel Staff",
    title: "Focused Action Queue",
    accent: "border-t-emerald-600",
    points: [
      "View assigned requests sorted by Critical/High urgency first",
      "Move tasks from Assigned to In Progress and Resolved",
      "Post student-visible updates or private internal staff remarks",
      "Eliminate scattered WhatsApp follow-ups and paper registers",
    ],
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardRoute = user ? ROLE_HOME_ROUTES[user.role] || "/student" : "/login";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-navy-950/95 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-accent shadow-md shadow-brand-600/30">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                CampusFlow
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-widest text-indigo-300 sm:block">
                Smart Campus Ops
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#portals" className="transition hover:text-white">
              Role Portals
            </a>
            <a href="#workflow" className="transition hover:text-white">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to={dashboardRoute} className="btn-primary py-2">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-navy-800 hover:text-white"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2">
                  Student Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-brand-accent/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              Theme 01 • Full-Stack Campus Administration SaaS
            </span>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Stop running campus requests on{" "}
              <span className="bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
                WhatsApp, Excel &amp; paper.
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              CampusFlow unifies hostel maintenance, outing &amp; leave
              permissions, department approvals, and club requests into one
              accountable platform with transparent priority detection, SLA
              auto-escalation, and live analytics.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? dashboardRoute : "/login"}
                className="btn-primary px-6 py-3 text-base"
              >
                {user ? "Go to Workspace" : "Launch Demo Portal"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-navy-800/80 px-6 py-3 text-base font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-navy-800"
              >
                Register as Student
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                3 Role-Based Workspaces
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                6 Campus Categories
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                MySQL + Flask + React
              </span>
            </div>
          </div>

          {/* Interactive-style SaaS Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-700/80 bg-navy-800/90 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-indigo-300">
                    CF-2026-0004
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-white">
                    Exposed sparking switchboard in Hostel A
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/40 bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-200">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Critical
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  Rule-Based Priority Rationale
                </p>
                <p className="mt-1 text-xs text-indigo-100">
                  Safety/emergency rule matched keyword(s): sparking • Target
                  SLA: 4 hours
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  { label: "Submitted", detail: "Diya Kapoor • Hostel A", done: true },
                  { label: "Assigned", detail: "Hostel Maintenance • Ramesh K.", done: true },
                  { label: "In Progress", detail: "Technician dispatched • MCB isolated", active: true },
                  { label: "Resolved", detail: "Pending final verification", done: false },
                ].map((step) => (
                  <div
                    key={step.label}
                    className="flex items-center justify-between rounded-lg border border-slate-700/60 bg-navy-900/70 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          step.done
                            ? "bg-emerald-400"
                            : step.active
                            ? "animate-pulse bg-amber-400"
                            : "bg-slate-600"
                        }`}
                      />
                      <span className="text-xs font-semibold text-white">
                        {step.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {step.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem -> Solution Strip */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Before: Lost in WhatsApp Chats
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Students repeat follow-ups with no ticket ID, no owner, and no
                visibility into approvals.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Before: Fragile Excel &amp; Paper Logs
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Manual sheets hide overdue safety issues and give management
                zero turnaround metrics.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                With CampusFlow: Full Accountability
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Automated priority, SLA deadlines, audited timelines, and live
                department analytics in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Platform Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Built like a production SaaS product
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Every module solves a real operational bottleneck across hostels,
              academic offices, and student clubs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="saas-card-interactive p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section id="portals" className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Role-Based Workspaces
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Tailored dashboards for every stakeholder
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PORTALS.map((portal) => (
              <div
                key={portal.badge}
                className={`saas-card border-t-4 ${portal.accent} p-6`}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5 text-brand-600" />
                  {portal.badge}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {portal.title}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                  {portal.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow CTA */}
      <section id="workflow" className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-brand-700 p-8 text-center text-white shadow-xl sm:p-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to test the full CampusFlow workflow?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              Log in with the seeded Student, Administrator, or Hostel Staff
              accounts to experience live priority detection, assignment,
              resolution, and analytics.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link
                to={user ? dashboardRoute : "/login"}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-navy-900 shadow-sm transition hover:bg-indigo-50"
              >
                {user ? "Return to Dashboard" : "Open Login Portal"}
                <ArrowRight className="h-4 w-4 text-brand-600" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-300/40 bg-indigo-500/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-500/30"
              >
                Create Student Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        CampusFlow — Smart Campus Request &amp; Administration Platform • Built
        with React, Tailwind CSS, Flask &amp; MySQL
      </footer>
    </div>
  );
}
