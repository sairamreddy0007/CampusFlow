import { FileText, UploadCloud, X } from "lucide-react";

export default function FileUploadBox({ file, onChange }) {
  return (
    <div>
      {!file ? (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-6 text-center transition hover:border-brand-500 hover:bg-indigo-50/30">
          <UploadCloud className="h-8 w-8 text-brand-600" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            Click to upload supporting document
          </p>
          <p className="mt-1 text-xs text-slate-400">
            PDF, PNG, JPG, or DOCX up to 5 MB
          </p>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.docx"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) onChange(selected);
            }}
          />
        </label>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-brand-600" />
            <div>
              <p className="text-sm font-semibold text-slate-800">{file.name}</p>
              <p className="text-xs text-slate-500">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-rose-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
