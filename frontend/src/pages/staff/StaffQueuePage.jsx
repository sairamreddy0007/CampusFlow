import { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import FilterBar from "../../components/requests/FilterBar";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { staffApi } from "../../api/staffApi";

export default function StaffQueuePage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
  });

  useEffect(() => {
    setLoading(true);
    staffApi
      .listAssignedRequests(filters)
      .then((res) => setRequests(res.data.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <AppLayout title="Assigned Task Queue">
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Department &amp; Hostel Queue
          </h2>
          <p className="text-sm text-slate-500">
            Open any request to move it to In Progress, post internal remarks,
            or mark it Resolved.
          </p>
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          showCategory={false}
        />

        {loading ? (
          <LoadingSpinner label="Loading task queue..." />
        ) : (
          <RequestTable requests={requests} showStudent />
        )}
      </div>
    </AppLayout>
  );
}
