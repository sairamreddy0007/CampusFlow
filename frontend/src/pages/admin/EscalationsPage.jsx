import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertOctagon, ArrowUpRight, RefreshCw } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import { adminApi } from "../../api/adminApi";
import { formatDateTime } from "../../utils/formatters";

export default function EscalationsPage() {
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listEscalations();
      setEscalations(res.data.escalations || []);
    } catch {
      setEscalations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleScan = async () => {
    setScanning(true);
    try {
      await adminApi.runEscalationCheck();
      await load();
    } finally {
      setScanning(false);
    }
  };

  return (
    <AppLayout title="SLA Escalations">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Automatic SLA Escalation Log
            </h2>
            <p className="text-sm text-slate-500">
              Audit trail of requests that exceeded their target resolution
              window.
            </p>
          </div>
          <button
            type="button"
            onClick={handleScan}
            disabled={scanning}
            className="btn-primary"
          >
            <RefreshCw
              className={`h-4 w-4 ${scanning ? "animate-spin" : ""}`}
            />
            {scanning ? "Scanning..." : "Scan Overdue SLAs Now"}
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading escalation records..." />
        ) : escalations.length === 0 ? (
          <EmptyState
            icon={AlertOctagon}
            title="No SLA Escalations Recorded"
            description="All campus requests are currently within their SLA resolution windows."
          />
        ) : (
          <div className="space-y-3">
            {escalations.map((item) => (
              <div
                key={item.id}
                className="saas-card flex flex-col justify-between gap-4 border-l-4 border-l-rose-500 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-rose-600">
                      {item.tracking_code}
                    </span>
                    <StatusBadge status={item.request_status} />
                    <PriorityBadge priority={item.priority} />
                    <span className="rounded bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                      Level {item.from_level} → Level {item.to_level}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.request_title}
                  </p>
                  <p className="text-xs text-slate-600">{item.reason}</p>
                  <p className="text-[11px] text-slate-400">
                    Triggered at {formatDateTime(item.created_at)} •{" "}
                    {item.triggered_by}
                  </p>
                </div>

                <Link
                  to={`/requests/${item.request_id}`}
                  className="btn-secondary shrink-0"
                >
                  Open Request
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
