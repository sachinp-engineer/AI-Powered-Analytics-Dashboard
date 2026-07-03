"""
database.py — SQLite database setup and query execution.
Loads India Life Insurance Claims CSV into an in-memory SQLite database on startup.
"""

import sqlite3
import csv
import os
import logging

logger = logging.getLogger(__name__)

DB_PATH = ":memory:"
_connection: sqlite3.Connection | None = None
_current_table: str = "insurance_claims"

DATA_CSV = os.path.join(os.path.dirname(__file__), "..", "data", "insurance_claims.csv")

CSV_COLUMNS = [
    "life_insurer", "year",
    "claims_pending_start_no", "claims_pending_start_amt",
    "claims_intimated_no", "claims_intimated_amt",
    "total_claims_no", "total_claims_amt",
    "claims_paid_no", "claims_paid_amt",
    "claims_repudiated_no", "claims_repudiated_amt",
    "claims_rejected_no", "claims_rejected_amt",
    "claims_unclaimed_no", "claims_unclaimed_amt",
    "claims_pending_end_no", "claims_pending_end_amt",
    "claims_paid_ratio_no", "claims_paid_ratio_amt",
    "claims_repudiated_rejected_ratio_no", "claims_repudiated_rejected_ratio_amt",
    "claims_pending_ratio_no", "claims_pending_ratio_amt",
    "category",
]


def get_connection() -> sqlite3.Connection:
    """Return the singleton database connection, initialising on first call."""
    global _connection
    if _connection is None:
        _connection = _init_db()
    return _connection


def _safe_float(val: str) -> float:
    """Convert string to float, returning 0.0 for empty / invalid values."""
    try:
        return float(val)
    except (ValueError, TypeError):
        return 0.0


def _init_db() -> sqlite3.Connection:
    """Create the insurance_claims table and populate it from the CSV."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS insurance_claims (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            life_insurer TEXT NOT NULL,
            year TEXT NOT NULL,
            claims_pending_start_no REAL,
            claims_pending_start_amt REAL,
            claims_intimated_no REAL,
            claims_intimated_amt REAL,
            total_claims_no REAL,
            total_claims_amt REAL,
            claims_paid_no REAL,
            claims_paid_amt REAL,
            claims_repudiated_no REAL,
            claims_repudiated_amt REAL,
            claims_rejected_no REAL,
            claims_rejected_amt REAL,
            claims_unclaimed_no REAL,
            claims_unclaimed_amt REAL,
            claims_pending_end_no REAL,
            claims_pending_end_amt REAL,
            claims_paid_ratio_no REAL,
            claims_paid_ratio_amt REAL,
            claims_repudiated_rejected_ratio_no REAL,
            claims_repudiated_rejected_ratio_amt REAL,
            claims_pending_ratio_no REAL,
            claims_pending_ratio_amt REAL,
            category TEXT
        )
        """
    )

    csv_path = os.path.normpath(DATA_CSV)
    if not os.path.exists(csv_path):
        logger.warning("insurance_claims.csv not found at %s — starting with empty table", csv_path)
        conn.commit()
        return conn

    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = []
        for r in reader:
            rows.append((
                r.get("life_insurer", ""),
                r.get("year", ""),
                _safe_float(r.get("claims_pending_start_no")),
                _safe_float(r.get("claims_pending_start_amt")),
                _safe_float(r.get("claims_intimated_no")),
                _safe_float(r.get("claims_intimated_amt")),
                _safe_float(r.get("total_claims_no")),
                _safe_float(r.get("total_claims_amt")),
                _safe_float(r.get("claims_paid_no")),
                _safe_float(r.get("claims_paid_amt")),
                _safe_float(r.get("claims_repudiated_no")),
                _safe_float(r.get("claims_repudiated_amt")),
                _safe_float(r.get("claims_rejected_no")),
                _safe_float(r.get("claims_rejected_amt")),
                _safe_float(r.get("claims_unclaimed_no")),
                _safe_float(r.get("claims_unclaimed_amt")),
                _safe_float(r.get("claims_pending_end_no")),
                _safe_float(r.get("claims_pending_end_amt")),
                _safe_float(r.get("claims_paid_ratio_no")),
                _safe_float(r.get("claims_paid_ratio_amt")),
                _safe_float(r.get("claims_repudiated_rejected_ratio_no")),
                _safe_float(r.get("claims_repudiated_rejected_ratio_amt")),
                _safe_float(r.get("claims_pending_ratio_no")),
                _safe_float(r.get("claims_pending_ratio_amt")),
                r.get("category", ""),
            ))

    placeholders = ", ".join(["?"] * 25)
    col_names = ", ".join(CSV_COLUMNS)
    cursor.executemany(
        f"INSERT INTO insurance_claims ({col_names}) VALUES ({placeholders})",
        rows,
    )
    conn.commit()
    logger.info("Loaded %d rows into insurance_claims table", len(rows))
    return conn


def execute_query(sql: str, table_name: str | None = None) -> list[dict]:
    """Execute a read-only SQL query and return rows as list of dicts."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Replace table references if using different table
    if table_name and table_name != "insurance_claims":
        sql = sql.replace("insurance_claims", table_name)
    else:
        sql = sql.replace("insurance_claims", _current_table)
    
    cursor.execute(sql)
    columns = [desc[0] for desc in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


def set_current_table(table_name: str) -> None:
    """Set the active table for queries (insurance_claims or uploaded_data)."""
    global _current_table
    _current_table = table_name
    logger.info("Switched to table: %s", table_name)


def get_current_table() -> str:
    """Get the currently active table name."""
    return _current_table


def load_csv_as_table(csv_content: str, table_name: str = "uploaded_data") -> None:
    """Load CSV content into a new table in the database."""
    import io
    conn = get_connection()
    cursor = conn.cursor()

    # Drop existing table if it exists
    cursor.execute(f"DROP TABLE IF EXISTS {table_name}")

    csv_reader = csv.DictReader(io.StringIO(csv_content))
    rows = list(csv_reader)

    if not rows:
        logger.error("CSV file is empty")
        raise ValueError("CSV file is empty")

    # Detect columns from CSV header
    columns = list(rows[0].keys())
    col_defs = ", ".join([f"{col.strip()} TEXT" for col in columns])

    # Create table
    cursor.execute(f"CREATE TABLE {table_name} ({col_defs})")

    # Insert rows
    placeholders = ", ".join(["?" for _ in columns])
    cursor.executemany(
        f"INSERT INTO {table_name} ({', '.join(columns)}) VALUES ({placeholders})",
        [[row.get(col, "") for col in columns] for row in rows],
    )
    conn.commit()
    set_current_table(table_name)
    logger.info("Loaded %d rows into %s table with columns: %s", len(rows), table_name, columns)


def get_schema() -> str:
    """Return the schema description for the insurance_claims table."""
    return (
        "CREATE TABLE insurance_claims (\n"
        "  id INTEGER PRIMARY KEY AUTOINCREMENT,\n"
        "  life_insurer TEXT NOT NULL,         -- insurer short name e.g. LIC, HDFC, ICICI_Pru, SBI, Max, ABSL ...\n"
        "  year TEXT NOT NULL,                 -- financial year e.g. '2017-18', '2018-19', '2019-20', '2020-21', '2021-22'\n"
        "  claims_pending_start_no REAL,       -- claims pending at start of year (count)\n"
        "  claims_pending_start_amt REAL,      -- claims pending at start of year (amount in crores)\n"
        "  claims_intimated_no REAL,           -- claims intimated during year (count)\n"
        "  claims_intimated_amt REAL,          -- claims intimated during year (amount in crores)\n"
        "  total_claims_no REAL,               -- total claims (count)\n"
        "  total_claims_amt REAL,              -- total claims (amount in crores)\n"
        "  claims_paid_no REAL,                -- claims settled/paid (count)\n"
        "  claims_paid_amt REAL,               -- claims paid (amount in crores)\n"
        "  claims_repudiated_no REAL,          -- claims repudiated (count)\n"
        "  claims_repudiated_amt REAL,         -- claims repudiated (amount in crores)\n"
        "  claims_rejected_no REAL,            -- claims rejected (count)\n"
        "  claims_rejected_amt REAL,           -- claims rejected (amount in crores)\n"
        "  claims_unclaimed_no REAL,           -- claims unclaimed (count)\n"
        "  claims_unclaimed_amt REAL,          -- claims unclaimed (amount in crores)\n"
        "  claims_pending_end_no REAL,         -- claims pending at end of year (count)\n"
        "  claims_pending_end_amt REAL,        -- claims pending at end of year (amount in crores)\n"
        "  claims_paid_ratio_no REAL,          -- claim settlement ratio by count (0-1)\n"
        "  claims_paid_ratio_amt REAL,         -- claim settlement ratio by amount (0-1)\n"
        "  claims_repudiated_rejected_ratio_no REAL,  -- repudiation+rejection ratio by count (0-1)\n"
        "  claims_repudiated_rejected_ratio_amt REAL, -- repudiation+rejection ratio by amount (0-1)\n"
        "  claims_pending_ratio_no REAL,       -- pending ratio by count (0-1)\n"
        "  claims_pending_ratio_amt REAL,      -- pending ratio by amount (0-1)\n"
        "  category TEXT                       -- claim category e.g. 'Individual Death Claims'\n"
        ")"
    )
