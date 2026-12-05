import asyncio
from dotenv import load_dotenv

load_dotenv()

from db import init_db, save_raw_leads
from modules.ai_pitch import generate_pitches
from modules.discovery import business_discovery
from modules.enrichment import enrich_new_leads
from modules.export import export_to_csv
from modules.scoring import score_enriched_leads


async def run_pipeline(
    category: str,
    city: str,
    pages: int = 1,
    enrich_limit: int | None = None,
    min_pitch_score: int = 75,
    output_csv: str = "leads_export.csv",
) -> None:
    init_db()

    # 1. Discovery
    print(f"\n[1/5] Discovering '{category}' in {city} (pages={pages})...")
    raw_leads = await business_discovery(category=category, city=city, pages=pages)
    new_saved = save_raw_leads(raw_leads)
    print(f"      Found {len(raw_leads)} | Newly saved to DB: {new_saved}")

    # 2. Enrichment
    print("\n[2/5] Enriching 'new' leads...")
    enriched = await enrich_new_leads(limit=enrich_limit, concurrency=3)
    print(f"      Enriched {len(enriched)} leads")

    # 3. Scoring
    print("\n[3/5] Scoring enriched leads...")
    scored = score_enriched_leads()
    hot_count = sum(1 for item in scored if item["tier"] == "HOT")
    print(f"      Scored {len(scored)} leads ({hot_count} HOT)")

    # 4. AI Pitch Generation
    print(f"\n[4/5] Generating AI pitches (score >= {min_pitch_score})...")
    pitched = await generate_pitches(min_score=min_pitch_score, concurrency=2)
    print(f"      Generated {len(pitched)} new pitches")

    # 5. Export
    print(f"\n[5/5] Exporting pitched leads to {output_csv}...")
    exported = export_to_csv(output_csv)
    print(f"      Done! {exported} total leads ready in {output_csv}\n")


if __name__ == "__main__":
    city = input("Enter The Location or City : ")

    asyncio.run(
        run_pipeline(
            category= input("Enter The Business Category You wanna Look For : "),
            city= input("Enter The Location or City of the business to search for : "),
            pages=1,
            enrich_limit=None,  # Processes all remaining 'new' leads
            min_pitch_score=75,
            output_csv="leads_export.csv",
        )
    )