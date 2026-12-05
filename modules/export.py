import csv
import json
from pathlib import Path
from urllib.parse import quote

from db import get_pitched_leads, init_db

EXPORT_COLUMNS = [
    "lead_tier",
    "lead_score",
    "business_name",
    "category",
    "city",
    "rating",
    "reviews",
    "digital_status",
    "phone",
    "clean_phone",
    "phone_type",
    "email",
    "website",
    "social_url",
    "recommended_pitch",
    "pitch_reason",
    "outreach_message",
    "whatsapp_link",
]


def _build_whatsapp_link(
    clean_phone: str | None, phone_type: str, message: str | None
) -> str:
    if phone_type != "mobile" or not clean_phone or not message:
        return ""
    return f"https://wa.me/{clean_phone}?text={quote(message)}"


def export_to_csv(output_path: str = "leads_export.csv") -> int:
    leads = get_pitched_leads()
    if not leads:
        return 0

    path = Path(output_path)
    with path.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=EXPORT_COLUMNS)
        writer.writeheader()

        for lead in leads:
            signals = json.loads(lead.get("signals_json") or "{}")
            phone_type = signals.get("phone_type", "none")
            wa_link = _build_whatsapp_link(
                lead.get("clean_phone"),
                phone_type,
                lead.get("outreach_message"),
            )

            writer.writerow(
                {
                    "lead_tier": lead.get("lead_tier", ""),
                    "lead_score": lead.get("lead_score", 0),
                    "business_name": lead.get("business_name", ""),
                    "category": lead.get("google_category") or lead.get("category", ""),
                    "city": lead.get("city", ""),
                    "rating": lead.get("rating", ""),
                    "reviews": lead.get("reviews", 0),
                    "digital_status": lead.get("digital_status", ""),
                    "phone": lead.get("phone", ""),
                    "clean_phone": lead.get("clean_phone", ""),
                    "phone_type": phone_type,
                    "email": lead.get("email", ""),
                    "website": lead.get("website", ""),
                    "social_url": lead.get("social_url", ""),
                    "recommended_pitch": lead.get("recommended_pitch", ""),
                    "pitch_reason": lead.get("pitch_reason", ""),
                    "outreach_message": lead.get("outreach_message", ""),
                    "whatsapp_link": wa_link,
                }
            )

    return len(leads)


if __name__ == "__main__":
    init_db()
    count = export_to_csv("leads_export.csv")
    print(f"Exported {count} pitched leads to leads_export.csv")