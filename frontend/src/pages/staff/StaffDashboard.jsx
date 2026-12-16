import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Layers, Wrench } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import StatCard from "../../components/common/StatCard";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { staffApi } from "../../api/staffApi";
import { useAuth } from "../../context/AuthContext";

export default function StaffDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    staffApi
      .listAssignedRequests()
      .then((res) => setRequests(res.data.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  const total = requests.length;
  const inProgress = requests.filter((r) => r.status === "In Progress").length;
  const pendingStart = requests.filter((r) => r.status === "Assigned").length;
  const resolved = requests.filter((r) => r.status === "Resolved").length;

  return (
    <AppLayout title="Staff Workbench">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 text-white shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            {user?.department_name || "Department / Hostel Operations"}
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            Hello, {user?.full_name || "Staff Member"}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Manage assigned tasks, update resolution progress, and log internal
            maintenance remarks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Assigned"
            value={total}
            icon={Layers}
            accent="indigo"
          />
          <StatCard
            title="Awaiting Pickup"
            value={pendingStart}
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="In Progress"
            value={inProgress}
            icon={Wrench}
            accent="purple"
          />
          <StatCard
            title="Resolved"
            value={resolved}
            icon={CheckCircle2}
            accent="emerald"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Active Assigned Requests
            </h3>
            <Link
              to="/staff/queue"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View Full Queue →
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading assigned tasks..." />
          ) : (
            <RequestTable requests={requests.slice(0, 8)} showStudent />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
