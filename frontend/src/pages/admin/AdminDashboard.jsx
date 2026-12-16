import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderKanban,
  RefreshCw,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppLayout from "../../components/layout/AppLayout";
import StatCard from "../../components/common/StatCard";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { adminApi } from "../../api/adminApi";
import { analyticsApi } from "../../api/analyticsApi";

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingSla, setCheckingSla] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reqRes, anaRes] = await Promise.all([
        adminApi.listAllRequests(),
        analyticsApi.getOverview(),
      ]);
      setRequests(reqRes.data.requests || []);
      setAnalytics(anaRes.data);
    } catch {
      setRequests([]);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunSlaCheck = async () => {
    setCheckingSla(true);
    try {
      await adminApi.runEscalationCheck();
      await loadData();
    } finally {
      setCheckingSla(false);
    }
  };

  const kpis = analytics?.kpis || {
    total_requests: requests.length,
    pending_requests: requests.filter(
      (r) => !["Resolved", "Rejected"].includes(r.status)
    ).length,
    resolved_requests: requests.filter((r) => r.status === "Resolved").length,
    overdue_requests: requests.filter((r) => r.is_overdue).length,
    avg_resolution_hours: 0,
  };

  return (
    <AppLayout title="Administrator Overview">
      {loading ? (
        <LoadingSpinner label="Loading campus operations overview..." />
      ) : (
        <div className="space-y-6">
          {/* Escalation Alert Banner */}
          {kpis.overdue_requests > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <p className="text-sm font-bold text-rose-900">
                    {kpis.overdue_requests} Overdue Request
                    {kpis.overdue_requests > 1 ? "s" : ""} Flagged for
                    Escalation
                  </p>
                  <p className="text-xs text-rose-700">
                    These requests have exceeded their category SLA deadline and
                    require immediate intervention.
                  </p>
                </div>
              </div>
              <Link
                to="/admin/escalations"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Review Escalations
              </Link>
            </div>
          )}

          {/* Header actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Campus Control Tower
              </h2>
              <p className="text-sm text-slate-500">
                Real-time SLA monitoring, department load, and triage queue.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunSlaCheck}
              disabled={checkingSla}
              className="btn-secondary"
            >
              <RefreshCw
                className={`h-4 w-4 ${checkingSla ? "animate-spin" : ""}`}
              />
              {checkingSla ? "Scanning SLAs..." : "Run SLA Escalation Check"}
            </button>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Requests"
              value={kpis.total_requests}
              icon={FolderKanban}
              accent="indigo"
            />
            <StatCard
              title="Pending Action"
              value={kpis.pending_requests}
              icon={Clock}
              accent="amber"
            />
            <StatCard
              title="Resolved"
              value={kpis.resolved_requests}
              subtitle={`Avg resolution: ${kpis.avg_resolution_hours ?? 0} hrs`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Overdue Escalations"
              value={kpis.overdue_requests}
              icon={AlertTriangle}
              accent="rose"
            />
          </div>

          {/* Category Quick Chart */}
          {analytics?.by_category?.length > 0 && (
            <div className="saas-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">
                  Requests by Category (Live DB)
                </h3>
                <Link
                  to="/admin/analytics"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Full Analytics Suite →
                </Link>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.by_category}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Latest Requests */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Latest Incoming Requests
              </h3>
              <Link
                to="/admin/requests"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Open Master Queue →
              </Link>
            </div>
            <RequestTable requests={requests.slice(0, 8)} showStudent />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
