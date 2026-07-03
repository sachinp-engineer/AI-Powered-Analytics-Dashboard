import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

/**
 * Send a natural-language prompt to the backend and return chart data.
 */
export async function queryDashboard(prompt) {
  const { data } = await api.post("/query", { prompt });
  return data;
}

/**
 * Fetch KPI summary metrics for the dashboard cards.
 */
export async function fetchSummary() {
  const { data } = await api.get("/summary");
  return data;
}

/**
 * Fetch available filter values (regions, categories, products, date range).
 */
export async function fetchFilters() {
  const { data } = await api.get("/filters");
  return data;
}

/**
 * Upload CSV file to the backend.
 */
export async function uploadCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post("http://localhost:8000/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data;
}

/**
 * Send a follow-up prompt with context from the previous query.
 */
export async function sendFollowUp(followUpPrompt, previousSql, previousChartType) {
  const { data } = await api.post("/follow-up", {
    follow_up_prompt: followUpPrompt,
    previous_sql: previousSql,
    previous_chart_type: previousChartType
  });
  return data;
}
