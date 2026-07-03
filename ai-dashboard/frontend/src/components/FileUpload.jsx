import { useState } from "react";
import { uploadCsv } from "../services/api";

export default function FileUpload({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const result = await uploadCsv(file);
      onUploadSuccess?.(result);
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || "Upload failed";
      setError(detail);
    } finally {
      setUploading(false);
      e.target.value = ""; // Reset input
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30
                        border border-red-500/50 rounded-lg cursor-pointer transition-colors">
        <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span className="text-sm font-medium text-red-300">
          {uploading ? "Uploading..." : "Upload CSV"}
        </span>
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
