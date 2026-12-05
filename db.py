import json
import sqlite3
from models.models import EnrichmentResult, PitchResult, RawLead

DB_PATH = "leads.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cid TEXT UNIQUE NOT NULL,
                status TEXT NOT NULL DEFAULT 'new',
                business_name TEXT NOT NULL,
                category TEXT NOT NULL,
                city TEXT NOT NULL,
                google_category TEXT,
                address TEXT,
                phone TEXT,
                website TEXT,
                rating REAL,
                reviews INTEGER DEFAULT 0,
                is_unclaimed INTEGER DEFAULT 0,
                clean_phone TEXT,
                email TEXT,
                social_url TEXT,
                raw_context TEXT,
                lead_score INTEGER DEFAULT 0,
                digital_status TEXT,
                recommended_pitch TEXT,
                pitch_reason TEXT,
                outreach_message TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cols = {
        row["name"]
        for row in conn.execute("PRAGMA table_info(leads)").fetchall()
        }
        if "signals_json" not in cols:
            conn.execute("ALTER TABLE leads ADD COLUMN signals_json TEXT")
        if "lead_tier" not in cols:
            conn.execute("ALTER TABLE leads ADD COLUMN lead_tier TEXT")


def save_raw_leads(leads: list[RawLead]) -> int:
    inserted = 0
    with get_connection() as conn:
        for lead in leads:
            cursor = conn.execute(
                """
                INSERT OR IGNORE INTO leads (
                    cid, business_name, category, city, google_category,
                    address, phone, website, rating, reviews, is_unclaimed
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    lead.cid,
                    lead.business_name,
                    lead.category,
                    lead.city,
                    lead.google_category,
                    lead.address,
                    lead.phone,
                    lead.website,
                    lead.rating,
                    lead.reviews,
                    int(lead.is_unclaimed),
                ),
            )
            inserted += cursor.rowcount
    return inserted


def get_leads_by_status(status: str) -> list[dict]:
    with get_connection() as conn:
        cursor = conn.execute(
            "SELECT * FROM leads WHERE status = ?",
            (status,),
        )
        return [dict(row) for row in cursor.fetchall()]

def save_enrichment(result: EnrichmentResult) -> None:
    new_status = "disqualified" if result.disqualifier else "enriched"
    signals = result.model_dump(exclude={"cid", "raw_context"})

    with get_connection() as conn:
        conn.execute(
            """
            UPDATE leads
            SET status = ?,
                clean_phone = ?,
                email = ?,
                social_url = ?,
                digital_status = ?,
                raw_context = ?,
                signals_json = ?
            WHERE cid = ?
            """,
            (
                new_status,
                result.clean_phone,
                result.email,
                result.social_url,
                result.digital_status,
                result.raw_context,
                json.dumps(signals),
                result.cid,
            ),
        )

def save_score(cid: str, score: int, tier: str) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            UPDATE leads
            SET status = 'scored',
                lead_score = ?,
                lead_tier = ?
            WHERE cid = ?
            """,
            (score, tier, cid),
        )

def get_leads_to_pitch(min_score: int = 75) -> list[dict]:
    with get_connection() as conn:
        cursor = conn.execute(
            """
            SELECT * FROM leads
            WHERE status = 'scored' AND lead_score >= ?
            ORDER BY lead_score DESC
            """,
            (min_score,),
        )
        return [dict(row) for row in cursor.fetchall()]


def save_pitch(cid: str, pitch: PitchResult) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            UPDATE leads
            SET status = 'pitched',
                recommended_pitch = ?,
                pitch_reason = ?,
                outreach_message = ?
            WHERE cid = ?
            """,
            (
                pitch.recommended_pitch,
                pitch.pitch_reason,
                pitch.outreach_message,
                cid,
            ),
        )
def get_pitched_leads() -> list[dict]:
    with get_connection() as conn:
        cursor = conn.execute(
            """
            SELECT * FROM leads
            WHERE status = 'pitched'
            ORDER BY lead_score DESC
            """
        )
        return [dict(row) for row in cursor.fetchall()]

if __name__ == "__main__":
    init_db()

    test_leads = [
        RawLead(
            cid="101",
            business_name="Test Hotel",
            category="Hotels",
            city="Siliguri",
            google_category="Resort hotel",
            phone="097359 15100",
            rating=4.5,
            reviews=25,
            is_unclaimed=True,
        ),
        RawLead(
            cid="102",
            business_name="Test Cafe",
            category="Cafes",
            city="Siliguri",
        ),
    ]

    print("First insert (expect 2):", save_raw_leads(test_leads))
    print("Duplicate insert (expect 0):", save_raw_leads(test_leads))
    print("Fetched new leads:", get_leads_by_status("new"))