import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME_ROUTES } from "../../utils/constants";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(ROLE_HOME_ROUTES[user.role] || "/student", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Unable to sign in. Verify your credentials and ensure the backend API is running."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Brand Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-brand-accent/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-accent shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">CampusFlow</span>
            <p className="text-xs text-indigo-300">
              Smart Campus Request & Administration
            </p>
          </div>
        </div>

        <div className="relative max-w-md space-y-6">
          <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
            Zero WhatsApp Chaos • Full SLA Accountability
          </span>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            One unified command center for campus operations.
          </h2>
          <p className="text-base text-slate-300">
            Submit hostel repairs, outing permissions, club approvals, and
            department requests with transparent priority detection, audit
            timelines, and live analytics.
          </p>
        </div>

        <div className="relative flex items-center gap-6 text-xs text-slate-400">
          <span>Role-Based Access Control</span>
          <span>•</span>
          <span>Explainable Priority Rules</span>
          <span>•</span>
          <span>SLA Auto-Escalation</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-slate-900">CampusFlow</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to your workspace
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Students, administrators, and department staff sign in here.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                University Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@campus.edu"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3"
            >
              {submitting ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-500">
            New student on campus?{" "}
            <Link
              to="/register"
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Create student account
            </Link>
          </p>

          {/* Hackathon Jury Quick-Fill (submits via real /api/auth/login) */}
          <div className="rounded-xl border border-slate-200 bg-slate-100/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Seeded Demo Accounts (Quick-Fill)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("aarav@campus.edu");
                  setPassword("Student@123");
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@campus.edu");
                  setPassword("Admin@123");
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("ramesh.hostel@campus.edu");
                  setPassword("Staff@123");
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700"
              >
                Hostel Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
