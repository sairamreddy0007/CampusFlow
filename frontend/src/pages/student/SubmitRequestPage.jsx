import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Sparkles } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import FileUploadBox from "../../components/requests/FileUploadBox";
import PriorityBadge from "../../components/common/PriorityBadge";
import { requestApi } from "../../api/requestApi";
import { REQUEST_CATEGORIES } from "../../utils/constants";

export default function SubmitRequestPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState(REQUEST_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    requestApi
      .getCategories()
      .then((res) => {
        const list = res.data.categories || [];
        setCategories(list);
        if (list.length > 0) setCategoryName(list[0].name);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!title.trim() && !description.trim()) {
        setPreview(null);
        return;
      }
      requestApi
        .previewPriority({
          category: categoryName,
          title,
          description,
        })
        .then((res) => setPreview(res.data))
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [categoryName, title, description]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", categoryName);
      formData.append("title", title.trim());
      formData.append("location_detail", locationDetail.trim());
      formData.append("description", description.trim());
      if (attachment) {
        formData.append("attachment", attachment);
      }

      const res = await requestApi.createRequest(formData);
      navigate(`/requests/${res.data.request.id}`);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Failed to submit request. Check your inputs and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions =
    categories.length > 0
      ? categories.map((c) => c.name)
      : REQUEST_CATEGORIES;

  return (
    <AppLayout title="Submit New Request">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="saas-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">
            Create Campus Request
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            CampusFlow automatically evaluates priority using transparent campus
            SLA rules and routes your request to the right office.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Category
                </label>
                <select
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="input-field"
                >
                  {categoryOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Location / Block / Club
                </label>
                <input
                  type="text"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g., Hostel B Room 312 / Robotics Club"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Request Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Water supply failure & sparking switchboard in Wing B"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Detailed Description
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue, dates, urgency, or exact requirement..."
                className="input-field"
              />
            </div>

            {/* Live Rule-Based Priority Preview */}
            {preview && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    Transparent Rule-Based Priority Preview
                  </span>
                  <PriorityBadge priority={preview.priority} />
                </div>
                <p className="mt-1.5 text-xs text-indigo-900">
                  {preview.priority_reason}
                </p>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Supporting Document (Optional)
              </label>
              <FileUploadBox file={attachment} onChange={setAttachment} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
