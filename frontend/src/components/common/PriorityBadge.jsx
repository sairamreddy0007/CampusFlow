import { AlertTriangle, Flame, Info, ShieldAlert } from "lucide-react";
import { PRIORITY_STYLES } from "../../utils/constants";

const ICONS = {
  Critical: ShieldAlert,
  High: Flame,
  Medium: AlertTriangle,
  Low: Info,
};

export default function PriorityBadge({ priority, reason, showReason = false }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Low;
  const Icon = ICONS[priority] || Info;

  return (
    <div className="inline-flex flex-col gap-1">
      <span
        title={reason || `Assigned priority: ${priority}`}
        className={`inline-flex w-fit items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${style}`}
      >
        <Icon className="h-3.5 w-3.5" />
        {priority}
      </span>
      {showReason && reason && (
        <span className="text-xs text-slate-500">{reason}</span>
      )}
    </div>
  );
}
