import { Link } from "react-router-dom";
import { AlertCircle, ArrowUpRight, Clock } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import PriorityBadge from "../common/PriorityBadge";
import EmptyState from "../common/EmptyState";
import { formatShortDate } from "../../utils/formatters";

export default function RequestTable({ requests = [], showStudent = false }) {
  if (requests.length === 0) {
    return (
      <EmptyState
        title="No requests match your view"
        description="Requests submitted or matching your active filters will appear here."
      />
    );
  }

  return (
    <div className="saas-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Request</th>
              {showStudent && <th className="px-5 py-3.5">Student</th>}
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Priority</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Submitted</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white text-sm">
            {requests.map((req) => (
              <tr
                key={req.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-brand-600">
                      {req.tracking_code}
                    </span>
                    {req.is_overdue && (
                      <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700 ring-1 ring-rose-200">
                        <AlertCircle className="h-3 w-3" />
                        Overdue
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-semibold text-slate-900 line-clamp-1">
                    {req.title}
                  </p>
                  {req.department_name && (
                    <p className="text-xs text-slate-400">
                      Dept: {req.department_name}
                    </p>
                  )}
                </td>

                {showStudent && (
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {req.student_name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {req.student_roll || req.student_email}
                    </p>
                  </td>
                )}

                <td className="px-5 py-4 text-slate-600">
                  {req.category_name}
                </td>

                <td className="px-5 py-4">
                  <PriorityBadge
                    priority={req.priority}
                    reason={req.priority_reason}
                  />
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={req.status} />
                </td>

                <td className="px-5 py-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {formatShortDate(req.created_at)}
                  </div>
                </td>

                <td className="px-5 py-4 text-right">
                  <Link
                    to={`/requests/${req.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    Inspect
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
