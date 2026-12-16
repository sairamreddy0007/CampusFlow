import { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import FilterBar from "../../components/requests/FilterBar";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { adminApi } from "../../api/adminApi";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    category: "",
    priority: "",
    date_from: "",
    overdue_only: false,
  });

  useEffect(() => {
    setLoading(true);
    adminApi
      .listAllRequests(filters)
      .then((res) => setRequests(res.data.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <AppLayout title="All Campus Requests">
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Master Triage Queue
          </h2>
          <p className="text-sm text-slate-500">
            Filter by category, priority, status, submission date, or SLA breach
            to review and assign requests.
          </p>
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          showDate
          showOverdue
        />

        {loading ? (
          <LoadingSpinner label="Loading campus requests..." />
        ) : (
          <RequestTable requests={requests} showStudent />
        )}
      </div>
    </AppLayout>
  );
}
