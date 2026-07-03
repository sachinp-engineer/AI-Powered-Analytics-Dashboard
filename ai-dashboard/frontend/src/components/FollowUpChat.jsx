import { useState } from "react";
import { sendFollowUp } from "../services/api";

export default function FollowUpChat({ lastResult, onNewResult }) {
  const [followUpPrompt, setFollowUpPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!followUpPrompt.trim() || !lastResult) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await sendFollowUp(
        followUpPrompt,
        lastResult.sql,
        lastResult.chart_type
      );
      onNewResult(result);
      setFollowUpPrompt("");
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || "Follow-up failed";
      setError(detail);
    } finally {
      setIsLoading(false);
    }
  };

  if (!lastResult) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-red-500" />
        <h3 className="text-sm font-semibold text-gray-300">Follow-up Questions</h3>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          placeholder="Filter or modify this chart..."
          value={followUpPrompt}
          onChange={(e) => setFollowUpPrompt(e.target.value)}
          disabled={isLoading}
          className="flex-1 px-3 py-2 bg-black/40 border border-red-900/30 rounded-lg
                     text-sm text-gray-200 placeholder-gray-500 outline-none
                     hover:border-red-700/50 focus:border-red-600/70 transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !followUpPrompt.trim()}
          className="px-3 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-900/50 disabled:cursor-not-allowed
                     text-xs font-medium text-white rounded-lg transition-colors"
        >
          {isLoading ? "Loading..." : "Ask"}
        </button>
      </form>
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
