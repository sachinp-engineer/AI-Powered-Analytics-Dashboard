"""
main.py — FastAPI application entrypoint.
"""

import logging
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import os
from dotenv import load_dotenv

from database import get_connection, execute_query, get_schema, load_csv_as_table, get_current_table
from gemini_service import generate_sql_and_chart

# Load environment variables
load_dotenv()

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="InsuraAI API", version="1.0.0")

# Allow the Vite dev server to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Initialise database on startup
# ---------------------------------------------------------------------------
@app.on_event("startup")
def startup():
    get_connection()
    logger.info("Database initialised")


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------
class QueryRequest(BaseModel):
    prompt: str = Field(..., min_length=3, max_length=500, description="Natural language query")


class QueryResponse(BaseModel):
    chart_type: str
    x_axis: str
    y_axis: str
    data: list[dict]
    sql: str  # included so the user can see the generated SQL


class FollowUpRequest(BaseModel):
    follow_up_prompt: str = Field(..., min_length=3, max_length=500)
    previous_sql: str = Field("", description="SQL from previous query for context")
    previous_chart_type: str = Field("", description="Previous chart type for context")


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.post("/query", response_model=QueryResponse)
def handle_query(body: QueryRequest):
    """Accept a natural language prompt and return chart-ready data."""
    logger.info("Received prompt: %s", body.prompt)

    # Step 1 — ask Gemini to produce SQL + chart metadata
    try:
        gemini_result = generate_sql_and_chart(body.prompt, get_schema())
    except ValueError as e:
        logger.error("Gemini error: %s", e)
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        logger.error("Config/quota error: %s", e)
        status = 429 if "quota" in str(e).lower() else 500
        raise HTTPException(status_code=status, detail=str(e))

    sql = gemini_result["sql"]
    logger.info("Generated SQL: %s", sql)

    # Step 2 — execute the query
    try:
        data = execute_query(sql)
    except Exception as e:
        logger.error("SQL execution error: %s", e)
        raise HTTPException(status_code=400, detail=f"SQL execution failed: {e}")

    if not data:
        raise HTTPException(status_code=404, detail="Query returned no results")

    return QueryResponse(
        chart_type=gemini_result["chart_type"],
        x_axis=gemini_result["x_axis"],
        y_axis=gemini_result["y_axis"],
        data=data,
        sql=sql,
    )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/summary")
def summary():
    """Return KPI summary metrics for the dashboard cards."""
    rows = execute_query(
        """
        SELECT
            ROUND(SUM(claims_paid_amt), 2)                       AS total_claims_paid,
            ROUND(SUM(claims_pending_end_amt), 2)                AS total_pending,
            CAST(SUM(claims_paid_no) AS INTEGER)                 AS claims_settled,
            ROUND(AVG(claims_paid_ratio_no) * 100, 1)            AS avg_settlement_ratio,
            COUNT(DISTINCT life_insurer)                         AS insurers,
            COUNT(DISTINCT year)                                 AS years
        FROM insurance_claims
        """
    )
    return rows[0] if rows else {}


@app.get("/filters")
def filters():
    """Return distinct filter values for the frontend filter bar."""
    insurers = [r["life_insurer"] for r in execute_query("SELECT DISTINCT life_insurer FROM insurance_claims ORDER BY life_insurer")]
    years = [r["year"] for r in execute_query("SELECT DISTINCT year FROM insurance_claims ORDER BY year")]
    categories = [r["category"] for r in execute_query("SELECT DISTINCT category FROM insurance_claims ORDER BY category")]
    return {
        "insurers": insurers,
        "years": years,
        "categories": categories,
    }


@app.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Accept CSV file upload and make it available for querying."""
    logger.info("Received upload: %s", file.filename)

    try:
        content = await file.read()
        csv_content = content.decode("utf-8")
        load_csv_as_table(csv_content, "uploaded_data")
        return {
            "message": "CSV uploaded and ready for querying",
            "filename": file.filename,
            "table_name": "uploaded_data"
        }
    except UnicodeDecodeError:
        logger.error("File encoding error")
        raise HTTPException(status_code=400, detail="CSV file must be UTF-8 encoded")
    except ValueError as e:
        logger.error("CSV parsing error: %s", e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error("Upload error: %s", e)
        raise HTTPException(status_code=500, detail=f"Upload failed: {e}")


@app.post("/follow-up", response_model=QueryResponse)
def handle_follow_up(body: FollowUpRequest):
    """Handle follow-up queries that filter or modify previous results."""
    logger.info("Received follow-up: %s", body.follow_up_prompt)

    try:
        gemini_result = generate_sql_and_chart(body.follow_up_prompt, get_schema())
    except (ValueError, RuntimeError) as e:
        logger.error("Gemini error: %s", e)
        raise HTTPException(status_code=400, detail=str(e))

    sql = gemini_result["sql"]
    logger.info("Generated SQL for follow-up: %s", sql)

    try:
        data = execute_query(sql)
    except Exception as e:
        logger.error("SQL execution error: %s", e)
        raise HTTPException(status_code=400, detail=f"SQL execution failed: {e}")

    if not data:
        raise HTTPException(status_code=404, detail="Follow-up query returned no results")

    return QueryResponse(
        chart_type=gemini_result["chart_type"],
        x_axis=gemini_result["x_axis"],
        y_axis=gemini_result["y_axis"],
        data=data,
        sql=sql,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
