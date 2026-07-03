import { useState } from "react";

const EXAMPLE_PROMPTS = [
  "Show total claims paid by insurer",
  "Show claims trend over years",
  "Compare claims growth over time",
  "Show settlement ratios by insurer",
  "Show pending claims by insurer",
  "Show claims distribution by category",
];

export default function PromptInput({ onSubmit, isLoading }) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt.trim());
    }
  };

  const handleExample = (example) => {
    setPrompt(example);
    onSubmit(example);
  };

  return (
    <div className="w-full space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask anything about the data…"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#1a1a1a] border border-red-900/30
                       text-gray-100 placeholder:text-gray-500 text-sm
                       focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40
                       transition-all"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white
                     text-sm font-semibold shadow-lg shadow-red-600/20
                     hover:from-red-500 hover:to-red-700
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Analyzing…
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Generate
            </>
          )}
        </button>
      </form>

      {/* Example prompt chips */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((ex) => (
          <button
            key={ex}
            onClick={() => handleExample(ex)}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs rounded-lg bg-red-900/20 border border-red-700/30
                       text-red-300 hover:bg-red-800/30 hover:border-red-600/50
                       hover:text-red-200 transition-all disabled:opacity-30"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
