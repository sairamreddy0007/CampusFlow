import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  FilePlus2,
  FolderOpen,
  XCircle,
} from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import StatCard from "../../components/common/StatCard";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { requestApi } from "../../api/requestApi";
import { useAuth } from "../../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    requestApi
      .listMyRequests()
      .then((res) => setRequests(res.data.requests || []))
      .catch((err) =>
        setError(err.response?.data?.error || "Could not load your requests.")
      )
      .finally(() => setLoading(false));
  }, []);

  const total = requests.length;
  const active = requests.filter(
    (r) => !["Resolved", "Rejected"].includes(r.status)
  ).length;
  const resolved = requests.filter((r) => r.status === "Resolved").length;
  const rejected = requests.filter((r) => r.status === "Rejected").length;

  return (
    <AppLayout title="Student Dashboard">
      <div className="space-y-6">
        {/* Welcome banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-brand-700 p-6 text-white shadow-lg sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              {user?.roll_number || "Student Portal"} •{" "}
              {user?.hostel_block || "Campus Resident"}
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              Welcome back, {user?.full_name?.split(" ")[0] || "Student"}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Track every administrative request in real time without chasing
              WhatsApp threads.
            </p>
          </div>
          <Link
            to="/student/new"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-indigo-50"
          >
            <FilePlus2 className="h-4 w-4 text-brand-600" />
            Submit New Request
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Submitted"
            value={total}
            icon={FolderOpen}
            accent="indigo"
          />
          <StatCard
            title="Active In Pipeline"
            value={active}
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="Resolved"
            value={resolved}
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            title="Rejected / Appealable"
            value={rejected}
            icon={XCircle}
            accent="rose"
          />
        </div>

        {/* Recent Requests */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Requests
            </h3>
            <Link
              to="/student/requests"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all requests →
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Fetching your requests..." />
          ) : error ? (
            <div className="saas-card border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-700">
              {error}
            </div>
          ) : (
            <RequestTable requests={requests.slice(0, 6)} />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
