import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Clock, FolderKanban, XCircle } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import StatCard from "../../components/common/StatCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import { analyticsApi } from "../../api/analyticsApi";

const PIE_COLORS = ["#4F46E5", "#7C3AED", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444"];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppLayout title="Campus Analytics">
        <LoadingSpinner label="Aggregating live database metrics..." />
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout title="Campus Analytics">
        <EmptyState
          title="Analytics Unavailable"
          description="Connect the Flask + MySQL backend to stream live database analytics."
        />
      </AppLayout>
    );
  }

  const { kpis, by_category, monthly_trends, department_performance } = data;

  return (
    <AppLayout title="Campus Analytics">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Total Requests"
            value={kpis.total_requests}
            icon={FolderKanban}
            accent="indigo"
          />
          <StatCard
            title="Pending"
            value={kpis.pending_requests}
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="Resolved"
            value={kpis.resolved_requests}
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            title="Rejected"
            value={kpis.rejected_requests}
            icon={XCircle}
            accent="rose"
          />
          <StatCard
            title="Avg Resolution"
            value={`${kpis.avg_resolution_hours}h`}
            subtitle="From submission to resolve"
            accent="purple"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Monthly Trends */}
          <div className="saas-card p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Monthly Request Volume
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              Total vs resolved requests over time
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Submitted"
                    stroke="#4F46E5"
                    fill="#E0E7FF"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#10B981"
                    fill="#D1FAE5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Requests by Category */}
          <div className="saas-card p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Distribution by Category
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              Live breakdown across the 6 campus categories
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={by_category}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {by_category.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Department Performance */}
        <div className="saas-card p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Department-Wise Performance
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Assigned vs Resolved vs Overdue requests per unit
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={department_performance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="assigned" name="Total Assigned" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overdue" name="Overdue" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
