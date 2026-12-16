import { Search } from "lucide-react";
import { REQUEST_CATEGORIES, REQUEST_STATUSES } from "../../utils/constants";

export default function FilterBar({
  filters,
  onChange,
  showPriority = true,
  showCategory = true,
  showDate = false,
  showOverdue = false,
}) {
  const update = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div className="saas-card p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search || ""}
            onChange={(e) => update("search", e.target.value)}
            placeholder="Search by ID (CF-...) or title..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={filters.status || ""}
          onChange={(e) => update("status", e.target.value)}
          className="input-field"
        >
          <option value="">All Statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {showCategory && (
          <select
            value={filters.category || ""}
            onChange={(e) => update("category", e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {REQUEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        {showPriority && (
          <select
            value={filters.priority || ""}
            onChange={(e) => update("priority", e.target.value)}
            className="input-field"
          >
            <option value="">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        )}

        {showDate && (
          <input
            type="date"
            value={filters.date_from || ""}
            onChange={(e) => update("date_from", e.target.value)}
            className="input-field"
            title="Submitted from date"
          />
        )}
      </div>

      {showOverdue && (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(filters.overdue_only)}
              onChange={(e) => update("overdue_only", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Show Overdue / Escalated Requests Only
          </label>
          <button
            type="button"
            onClick={() =>
              onChange({
                search: "",
                status: "",
                category: "",
                priority: "",
                date_from: "",
                overdue_only: false,
              })
            }
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
