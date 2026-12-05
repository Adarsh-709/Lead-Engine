import asyncio
import os
import httpx
from dotenv import load_dotenv
from models.models import RawLead

SERPER_MAPS_URL = "https://google.serper.dev/maps"


async def business_discovery(
    category: str, city: str, pages: int = 1
) -> list[RawLead]:
    api_key = os.getenv("SERPER_API_KEY")
    if not api_key:
        raise ValueError("Missing SERPER_API_KEY in .env")

    headers = {
        "X-API-KEY": api_key,
        "Content-Type": "application/json",
    }

    leads: list[RawLead] = []
    ll: str | None = None

    async with httpx.AsyncClient(timeout=15.0) as client:
        for page in range(1, pages + 1):
            payload: dict = {
                "q": f"{category} in {city}",
                "gl": "in",
                "hl": "en",
                "page": page,
            }
            if ll:
                payload["ll"] = ll

            response = await client.post(
                SERPER_MAPS_URL, headers=headers, json=payload
            )
            response.raise_for_status()
            data = response.json()

            if not ll and data.get("ll"):
                ll = data["ll"]

            places = data.get("places", [])
            if not places:
                break

            for place in places:
                cid = str(place.get("cid") or "").strip()
                title = str(place.get("title") or "").strip()
                if not cid or not title:
                    continue

                leads.append(
                    RawLead(
                        cid=cid,
                        business_name=title,
                        category=category,
                        city=city,
                        google_category=place.get("type") or place.get("category"),
                        address=place.get("address"),
                        phone=place.get("phoneNumber"),
                        website=place.get("website"),
                        rating=place.get("rating"),
                        reviews=place.get("ratingCount") or 0,
                        is_unclaimed=bool(place.get("isUnclaimedListing", False)),
                    )
                )

    return leads


if __name__ == "__main__":
    load_dotenv()
    results = asyncio.run(business_discovery("Dental Clinics", "Siliguri", pages=1))
    print(f"Found {len(results)} leads")
    for lead in results[:3]:
        print(lead.model_dump())