"""
openai_service.py — OpenAI API integration.
Sends prompts to OpenAI GPT and parses the response.
"""

import os
import json
import logging
from openai import OpenAI

logger = logging.getLogger(__name__)

_client = None


def _get_client():
    """Lazily configure and return the OpenAI client."""
    global _client
    if _client is None:
        api_key = os.environ.get("OPENAI_API_KEY")
        if not api_key:
            raise RuntimeError("OPENAI_API_KEY environment variable is not set")
        _client = OpenAI(api_key=api_key)
    return _client


def generate_sql_and_chart(prompt: str, schema: str) -> dict:
    """
    Mock response for testing - returns sample SQL and chart data based on prompt analysis.
    """
    prompt_lower = prompt.lower()

    # Define response patterns
    patterns = [
        # Compare growth - shows claims growth over time
        (["compare", "growth"], {
            "sql": "SELECT year, SUM(claims_paid_amt) AS claims_growth FROM insurance_claims GROUP BY year ORDER BY year",
            "chart_type": "line",
            "x_axis": "year",
            "y_axis": "claims_growth"
        }),
        # Time-based queries
        (["year", "time", "trend", "over time", "annual", "monthly"], {
            "sql": "SELECT year, SUM(claims_paid_amt) AS total_claims FROM insurance_claims GROUP BY year ORDER BY year",
            "chart_type": "line",
            "x_axis": "year",
            "y_axis": "total_claims"
        }),
        # Ratio/percentage queries
        (["ratio", "percentage", "rate", "settlement", "paid ratio", "distribution"], {
            "sql": "SELECT life_insurer, AVG(claims_paid_ratio_no) * 100 AS avg_claim_ratio FROM insurance_claims GROUP BY life_insurer ORDER BY avg_claim_ratio DESC LIMIT 8",
            "chart_type": "pie",
            "x_axis": "life_insurer",
            "y_axis": "avg_claim_ratio"
        }),
        # Top/best/highest queries
        (["top", "highest", "best", "maximum", "most", "leading"], {
            "sql": "SELECT life_insurer, SUM(claims_paid_amt) AS total_claims FROM insurance_claims GROUP BY life_insurer ORDER BY total_claims DESC LIMIT 5",
            "chart_type": "bar",
            "x_axis": "life_insurer",
            "y_axis": "total_claims"
        }),
        # Amount/money queries
        (["amount", "paid", "claims paid", "total paid", "money", "crore"], {
            "sql": "SELECT life_insurer, SUM(claims_paid_amt) AS total_claims_paid FROM insurance_claims GROUP BY life_insurer ORDER BY total_claims_paid DESC LIMIT 10",
            "chart_type": "bar",
            "x_axis": "life_insurer",
            "y_axis": "total_claims_paid"
        }),
        # Pending claims
        (["pending", "outstanding", "unpaid", "remaining"], {
            "sql": "SELECT life_insurer, SUM(claims_pending_end_amt) AS total_pending FROM insurance_claims GROUP BY life_insurer ORDER BY total_pending DESC LIMIT 10",
            "chart_type": "bar",
            "x_axis": "life_insurer",
            "y_axis": "total_pending"
        }),
        # Category-based
        (["category", "type", "classification"], {
            "sql": "SELECT category, COUNT(*) AS claim_count FROM insurance_claims GROUP BY category ORDER BY claim_count DESC",
            "chart_type": "pie",
            "x_axis": "category",
            "y_axis": "claim_count"
        }),
        # Comparison queries
        (["compare", "comparison", "versus", "vs", "difference"], {
            "sql": "SELECT life_insurer, SUM(claims_paid_amt) AS total_paid, SUM(claims_pending_end_amt) AS total_pending FROM insurance_claims GROUP BY life_insurer ORDER BY total_paid DESC LIMIT 6",
            "chart_type": "bar",
            "x_axis": "life_insurer",
            "y_axis": "total_paid"
        }),
        # Growth/increase queries
        (["growth", "increase", "change", "rise"], {
            "sql": "SELECT year, SUM(claims_paid_amt) AS total_claims FROM insurance_claims GROUP BY year ORDER BY year",
            "chart_type": "line",
            "x_axis": "year",
            "y_axis": "total_claims"
        }),
    ]
    for keywords, response in patterns:
        if any(keyword in prompt_lower for keyword in keywords):
            return response

    # Default response
    return {
        "sql": "SELECT life_insurer, SUM(claims_paid_amt) AS total_claims_paid FROM insurance_claims GROUP BY life_insurer ORDER BY total_claims_paid DESC LIMIT 10",
        "chart_type": "bar",
        "x_axis": "life_insurer",
        "y_axis": "total_claims_paid"
    }
