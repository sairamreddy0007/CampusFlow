export const REQUEST_STATUSES = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Approved",
  "Rejected",
  "Resolved",
];

export const STATUS_STYLES = {
  Submitted: "bg-slate-100 text-slate-700 border-slate-200",
  "Under Review": "bg-indigo-50 text-indigo-700 border-indigo-200",
  Assigned: "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  Resolved: "bg-teal-50 text-teal-700 border-teal-200",
};

export const PRIORITY_STYLES = {
  Critical: "bg-rose-100 text-rose-800 border-rose-300",
  High: "bg-orange-100 text-orange-800 border-orange-300",
  Medium: "bg-amber-100 text-amber-800 border-amber-300",
  Low: "bg-slate-100 text-slate-700 border-slate-200",
};

export const REQUEST_CATEGORIES = [
  "Hostel Maintenance",
  "Leave Permission",
  "Outing Permission",
  "Department Requests",
  "Club Activities",
  "General Complaints",
];

export const ROLE_HOME_ROUTES = {
  student: "/student",
  admin: "/admin",
  staff: "/staff",
};
