import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import MetricCard from "../components/MetricCard";
import PromptInput from "../components/PromptInput";
import Dashboard from "../components/Dashboard";
import FileUpload from "../components/FileUpload";
import FollowUpChat from "../components/FollowUpChat";
import { queryDashboard, fetchSummary } from "../services/api";

export default function Home() {
  const [collapsed, setCollapsed] = useState(false);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);
  const [uploadMessage, setUploadMessage] = useState(null);

  // Load summary KPIs on mount
  useEffect(() => {
    fetchSummary().then(setSummary).catch(() => {});
  }, []);

  const handleSubmit = async (prompt) => {
    // keep uploadMessage so CSV guidance remains visible
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await queryDashboard(prompt);
      setResult(data);
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || "Something went wrong";
      setError(detail);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadSuccess = (message) => {
    setUploadMessage(message);
    setError(null);
  };

  const handleFollowUpResult = (newResult) => {
    setResult(newResult);
  };

  const sidebarWidth = collapsed ? "68px" : "224px";

  return (
    <div className="min-h-screen bg-black">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      {/* Main area */}
      <div className="transition-[margin] duration-300 ease-in-out" style={{ marginLeft: sidebarWidth }}>
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-6 bg-black/80 backdrop-blur-xl border-b border-red-900/30">
          <div>
            <h1 className="text-lg font-semibold text-white">InsuraAI</h1>
            <p className="text-xs text-red-400">Analytics & Insights</p>
          </div>
        </header>

        {/* Content */}
        <main className="p-6 space-y-6">
          {/* KPI Cards */}
          {summary && (
            <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <MetricCard label="Total Claims Paid" value={summary.total_claims_paid} />
              <MetricCard label="Total Pending" value={summary.total_pending} />
              <MetricCard label="Claims Settled" value={summary.claims_settled} />
              <MetricCard label="Avg Settlement %" value={summary.avg_settlement_ratio} suffix="%" />
              <MetricCard label="Insurers" value={summary.insurers} />
              <MetricCard label="Years" value={summary.years} />
            </section>
          )}

          {/* Prompt Input & File Upload */}
          <div className="space-y-3">
            <section className="bg-black/40 p-5 rounded-lg border border-red-900/30">
              <h2 className="text-sm font-semibold text-gray-300 mb-4">Query Assistant</h2>
              <PromptInput onSubmit={handleSubmit} isLoading={isLoading} />
            </section>
            
            <section className="bg-black/40 p-5 rounded-lg border border-red-900/30">
              <FileUpload onUploadSuccess={handleUploadSuccess} />
            </section>
            
            {uploadMessage && (
              <div className="bg-green-500/5 border border-green-500/20 px-5 py-3 rounded-lg flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-green-300">{uploadMessage.message}</p>
                    <p className="text-xs text-green-400 mt-1">File: {uploadMessage.filename}</p>
                  </div>
                </div>
                <div className="text-xs text-gray-400">
                  After uploading a CSV you can ask natural language questions about its contents.
                </div>
              </div>
            )}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <span className="text-sm text-gray-500">Loading...</span>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-500/5 border border-red-500/20 px-5 py-4 rounded-lg flex items-start gap-3">
              <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-red-300">Error</p>
                <p className="text-xs text-red-400 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Chart Dashboard & Follow-up */}
          <Dashboard result={result} />
          
          {result && (
            <>
              <section className="bg-black/40 p-5 rounded-lg border border-red-900/30">
                <FollowUpChat lastResult={result} onNewResult={handleFollowUpResult} />
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
