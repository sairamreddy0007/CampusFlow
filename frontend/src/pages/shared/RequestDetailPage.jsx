import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  XCircle,
} from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import StatusTimeline from "../../components/requests/StatusTimeline";
import CommentThread from "../../components/requests/CommentThread";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Modal from "../../components/common/Modal";
import { requestApi } from "../../api/requestApi";
import { adminApi } from "../../api/adminApi";
import { staffApi } from "../../api/staffApi";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime } from "../../utils/formatters";
import axiosClient from "../../api/axiosClient";

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [history, setHistory] = useState([]);
  const [comments, setComments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  // Admin Assign state
  const [assignDeptId, setAssignDeptId] = useState("");
  const [assignStaffId, setAssignStaffId] = useState("");
  const [assignNote, setAssignNote] = useState("");

  // Reject / Appeal modals
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [appealOpen, setAppealOpen] = useState(false);
  const [appealReason, setAppealReason] = useState("");
  const [staffNote, setStaffNote] = useState("");

  const loadDetail = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await requestApi.getRequestById(id);
      setRequest(res.data.request);
      setHistory(res.data.status_history || []);
      setComments(res.data.comments || []);

      if (user?.role === "admin") {
        const [deptRes, staffRes] = await Promise.all([
          adminApi.listDepartments(),
          adminApi.listStaff(),
        ]);
        setDepartments(deptRes.data.departments || []);
        setStaffList(staffRes.data.staff || []);
        setAssignDeptId(res.data.request.department_id || "");
        setAssignStaffId(res.data.request.assigned_staff_id || "");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Unable to load request details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleDownloadAttachment = async () => {
    try {
      const res = await axiosClient.get(`/requests/${id}/attachment`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", request.attachment_name || "attachment");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setError("Failed to download attachment.");
    }
  };

  const handleAdminStatus = async (status, note = "") => {
    await adminApi.reviewRequest(id, { status, note });
    setActionMsg(`Request updated to ${status}.`);
    await loadDetail();
  };

  const handleAdminReject = async (e) => {
    e.preventDefault();
    await adminApi.reviewRequest(id, {
      status: "Rejected",
      rejection_reason: rejectReason,
      note: rejectReason,
    });
    setRejectOpen(false);
    setRejectReason("");
    setActionMsg("Request rejected with reason logged.");
    await loadDetail();
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    await adminApi.assignRequest(id, {
      department_id: Number(assignDeptId),
      staff_id: assignStaffId ? Number(assignStaffId) : null,
      note: assignNote,
    });
    setAssignNote("");
    setActionMsg("Request assigned successfully.");
    await loadDetail();
  };

  const handleStaffStatus = async (status) => {
    await staffApi.updateProgress(id, { status, note: staffNote });
    setStaffNote("");
    setActionMsg(`Progress updated to ${status}.`);
    await loadDetail();
  };

  const handleAppeal = async (e) => {
    e.preventDefault();
    await requestApi.appealRequest(id, appealReason);
    setAppealOpen(false);
    setAppealReason("");
    setActionMsg("Appeal submitted. Request is back Under Review.");
    await loadDetail();
  };

  const handlePostComment = async (body, isInternal) => {
    await requestApi.addComment(id, body, isInternal);
    await loadDetail();
  };

  if (loading) {
    return (
      <AppLayout title="Request Detail">
        <LoadingSpinner label="Loading request lifecycle..." />
      </AppLayout>
    );
  }

  if (error || !request) {
    return (
      <AppLayout title="Request Detail">
        <div className="saas-card p-6 text-sm text-rose-700">
          {error || "Request not found."}
        </div>
      </AppLayout>
    );
  }

  const filteredStaff = assignDeptId
    ? staffList.filter((s) => String(s.department_id) === String(assignDeptId))
    : staffList;

  return (
    <AppLayout title={`Request ${request.tracking_code}`}>
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {actionMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {actionMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Main Column */}
          <div className="space-y-6 lg:col-span-2">
            <div className="saas-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700">
                    {request.tracking_code}
                  </span>
                  <StatusBadge status={request.status} />
                  <PriorityBadge priority={request.priority} />
                  {request.is_overdue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5" />
                      SLA Overdue (Escalation Lv.{request.escalation_level})
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  Submitted {formatDateTime(request.created_at)}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {request.title}
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {request.description}
              </p>

              {/* Transparent Priority Explanation */}
              <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                  <ShieldAlert className="h-4 w-4 text-indigo-600" />
                  Rule-Based Priority Rationale
                </div>
                <p className="mt-1 text-xs text-indigo-800">
                  {request.priority_reason}
                </p>
              </div>

              {request.rejection_reason && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    Rejection Reason
                  </p>
                  <p className="mt-1 text-sm text-rose-700">
                    {request.rejection_reason}
                  </p>
                </div>
              )}

              {/* Metadata grid */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="font-semibold text-slate-800">
                    {request.category_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Location / Unit</p>
                  <p className="font-semibold text-slate-800">
                    {request.location_detail || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Assigned Dept</p>
                  <p className="font-semibold text-slate-800">
                    {request.department_name || "Unassigned"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">SLA Deadline</p>
                  <p className="font-semibold text-slate-800">
                    {formatDateTime(request.sla_deadline)}
                  </p>
                </div>
              </div>

              {request.attachment_name && (
                <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">
                    Attachment: {request.attachment_name}
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadAttachment}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              )}
            </div>

            {/* Visual Status Timeline */}
            <div className="saas-card p-6">
              <h3 className="mb-5 text-base font-semibold text-slate-900">
                Visual Status Timeline
              </h3>
              <StatusTimeline history={history} />
            </div>

            {/* Comments & Internal Notes */}
            <div className="saas-card p-6">
              <h3 className="mb-4 text-base font-semibold text-slate-900">
                Discussion &amp; Remarks
              </h3>
              <CommentThread
                comments={comments}
                canPostInternal={["admin", "staff"].includes(user?.role)}
                onSubmit={handlePostComment}
              />
            </div>
          </div>

          {/* Right Role Action Sidebar */}
          <div className="space-y-6">
            {/* Student Info Card */}
            <div className="saas-card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Requester Details
              </h3>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {request.student_name}
              </p>
              <p className="text-xs text-slate-500">{request.student_email}</p>
              {request.student_roll && (
                <p className="mt-1 text-xs text-slate-600">
                  ID: {request.student_roll}
                </p>
              )}
              {request.assigned_staff_name && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-400">Assigned Staff</p>
                  <p className="text-sm font-semibold text-slate-800">
                    {request.assigned_staff_name}
                  </p>
                </div>
              )}
            </div>

            {/* Student Appeal Action */}
            {user?.role === "student" && request.status === "Rejected" && (
              <div className="saas-card border-amber-200 bg-amber-50/50 p-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Disagree with rejection?
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  You can reopen and appeal this decision with additional
                  justification.
                </p>
                <button
                  type="button"
                  onClick={() => setAppealOpen(true)}
                  className="btn-primary mt-4 w-full"
                >
                  <RotateCcw className="h-4 w-4" />
                  Appeal &amp; Reopen Request
                </button>
              </div>
            )}

            {/* Admin Actions */}
            {user?.role === "admin" && (
              <div className="saas-card space-y-5 p-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Administrator Controls
                </h3>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleAdminStatus("Under Review", "Picked up for review")
                    }
                    className="btn-secondary w-full"
                  >
                    Mark Under Review
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAdminStatus("Approved", "Approved by administrator")
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Request
                  </button>
                </div>

                <form
                  onSubmit={handleAssign}
                  className="space-y-3 border-t border-slate-100 pt-4"
                >
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <UserCheck className="h-3.5 w-3.5" />
                    Assign Department &amp; Staff
                  </h4>
                  <select
                    required
                    value={assignDeptId}
                    onChange={(e) => {
                      setAssignDeptId(e.target.value);
                      setAssignStaffId("");
                    }}
                    className="input-field"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignStaffId}
                    onChange={(e) => setAssignStaffId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Assign Specific Staff (Optional)</option>
                    {filteredStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    placeholder="Assignment instruction note..."
                    className="input-field"
                  />
                  <button type="submit" className="btn-primary w-full">
                    Assign &amp; Notify
                  </button>
                </form>
              </div>
            )}

            {/* Staff Actions */}
            {user?.role === "staff" && (
              <div className="saas-card space-y-4 p-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Staff Execution Controls
                </h3>
                <textarea
                  rows={2}
                  value={staffNote}
                  onChange={(e) => setStaffNote(e.target.value)}
                  placeholder="Progress or resolution note..."
                  className="input-field"
                />
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleStaffStatus("In Progress")}
                    className="btn-secondary w-full"
                  >
                    Mark In Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStaffStatus("Resolved")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Resolved
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Request"
      >
        <form onSubmit={handleAdminReject} className="space-y-4">
          <p className="text-sm text-slate-600">
            Provide a clear reason for rejecting this request. The student will
            be notified immediately.
          </p>
          <textarea
            rows={3}
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>

      {/* Appeal Modal */}
      <Modal
        isOpen={appealOpen}
        onClose={() => setAppealOpen(false)}
        title="Appeal & Reopen Request"
      >
        <form onSubmit={handleAppeal} className="space-y-4">
          <p className="text-sm text-slate-600">
            Explain why this request should be reconsidered by the
            administration.
          </p>
          <textarea
            rows={3}
            required
            value={appealReason}
            onChange={(e) => setAppealReason(e.target.value)}
            placeholder="Provide updated context or clarification..."
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAppealOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Appeal
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
