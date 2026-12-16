import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import FilterBar from "../../components/requests/FilterBar";
import RequestTable from "../../components/requests/RequestTable";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { requestApi } from "../../api/requestApi";

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    category: "",
    priority: "",
  });

  useEffect(() => {
    setLoading(true);
    requestApi
      .listMyRequests(filters)
      .then((res) => setRequests(res.data.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <AppLayout title="My Requests">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Request History
            </h2>
            <p className="text-sm text-slate-500">
              Filter and inspect all requests you have submitted.
            </p>
          </div>
          <Link to="/student/new" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            New Request
          </Link>
        </div>

        <FilterBar filters={filters} onChange={setFilters} />

        {loading ? (
          <LoadingSpinner label="Loading request history..." />
        ) : (
          <RequestTable requests={requests} />
        )}
      </div>
    </AppLayout>
  );
}
