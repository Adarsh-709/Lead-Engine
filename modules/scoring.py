import json
from db import get_leads_by_status, init_db, save_score

GAP_SCORES = {
    "no_website": 45,
    "broken_website": 45,
    "social_only": 40,
    "directory_only": 40,
    "diy_subdomain": 40,
    "no_ssl": 30,
    "basic_website": 25,
    "modern_website": 10,
}


def calculate_lead_score(lead: dict) -> tuple[int, str, list[str]]:
    """Return (score_0_to_100, tier, breakdown_reasons) for an enriched lead."""
    signals = json.loads(lead.get("signals_json") or "{}")
    reasons: list[str] = []

    # 1. Digital Gap (max 45)
    digital_status = lead.get("digital_status") or "no_website"
    gap_pts = GAP_SCORES.get(digital_status, 10)
    reasons.append(f"{digital_status} (+{gap_pts})")

    if lead.get("is_unclaimed"):
        gap_pts = min(45, gap_pts + 5)
        reasons.append("unclaimed_gbp (+5)")

    # 2. Business Traction & Budget Signal (max 35)
    reviews = lead.get("reviews") or 0
    if reviews >= 200:
        rev_pts = 20
    elif reviews >= 50:
        rev_pts = 15
    elif reviews >= 15:
        rev_pts = 10
    elif reviews >= 5:
        rev_pts = 5
    else:
        rev_pts = 0

    rating = lead.get("rating") or 0.0
    if rating >= 4.5:
        rat_pts = 15
    elif rating >= 4.0:
        rat_pts = 10
    elif rating >= 3.5:
        rat_pts = 5
    else:
        rat_pts = 0

    traction_pts = rev_pts + rat_pts
    reasons.append(f"{reviews} revs / {rating}★ (+{traction_pts})")

    # 3. Reachability (max 20)
    phone_type = signals.get("phone_type", "none")
    if phone_type == "mobile":
        reach_pts = 15
        reasons.append("whatsapp_mobile (+15)")
    elif phone_type == "landline":
        reach_pts = 5
        reasons.append("landline_only (+5)")
    else:
        reach_pts = 0

    if lead.get("email") or lead.get("social_url"):
        reach_pts += 5
        reasons.append("email_or_social (+5)")

    total = min(100, gap_pts + traction_pts + reach_pts)

    if total >= 75:
        tier = "HOT"
    elif total >= 50:
        tier = "WARM"
    else:
        tier = "COLD"

    return total, tier, reasons


def score_enriched_leads() -> list[dict]:
    leads = get_leads_by_status("enriched")
    scored: list[dict] = []

    for lead in leads:
        score, tier, reasons = calculate_lead_score(lead)
        save_score(lead["cid"], score, tier)
        scored.append(
            {
                "cid": lead["cid"],
                "business_name": lead["business_name"],
                "digital_status": lead["digital_status"],
                "score": score,
                "tier": tier,
                "reasons": reasons,
            }
        )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored


if __name__ == "__main__":
    init_db()
    results = score_enriched_leads()
    print(f"Scored {len(results)} leads:\n")
    for item in results:
        breakdown = ", ".join(item["reasons"])
        print(
            f"[{item['tier']}] {item['score']:>3}/100 | "
            f"{item['business_name']} | {breakdown}"
        )