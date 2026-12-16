import { useState } from "react";
import { Lock, MessageSquare, Send } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";

export default function CommentThread({
  comments = [],
  canPostInternal = false,
  onSubmit,
}) {
  const [body, setBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(body.trim(), isInternal);
      setBody("");
      setIsInternal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {comments.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
            <MessageSquare className="h-4 w-4 text-slate-400" />
            No remarks or messages yet.
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className={`rounded-xl border p-4 ${
                c.is_internal
                  ? "border-amber-200 bg-amber-50/70"
                  : "border-slate-200 bg-slate-50/60"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {c.author_name}
                  </span>
                  <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                    {c.author_role}
                  </span>
                  {c.is_internal && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      <Lock className="h-2.5 w-2.5" />
                      Internal Staff Note
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(c.created_at)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                {c.body}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 pt-2">
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add a comment, update, or clarification..."
          className="input-field"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          {canPostInternal ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-amber-800">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
              />
              Mark as internal remark (hidden from student)
            </label>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={submitting || !body.trim()}
            className="btn-primary"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>
    </div>
  );
}
