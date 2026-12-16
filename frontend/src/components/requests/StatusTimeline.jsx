import { CheckCircle2, Clock } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";
import StatusBadge from "../common/StatusBadge";

export default function StatusTimeline({ history = [] }) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-slate-500">No status history recorded yet.</p>
    );
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6">
      {history.map((item, idx) => {
        const isLatest = idx === history.length - 1;
        return (
          <li key={item.id || idx} className="relative">
            <span
              className={`absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${
                isLatest
                  ? "bg-brand-600 text-white"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {isLatest ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={item.new_status} />
                {item.old_status && (
                  <span className="text-xs text-slate-400">
                    from {item.old_status}
                  </span>
                )}
              </div>
              <time className="text-xs text-slate-400">
                {formatDateTime(item.created_at)}
              </time>
            </div>
            {item.note && (
              <p className="mt-1.5 text-sm text-slate-700">{item.note}</p>
            )}
            {item.changed_by_name && (
              <p className="mt-1 text-xs text-slate-400">
                Updated by {item.changed_by_name}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
