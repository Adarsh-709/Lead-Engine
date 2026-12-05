import asyncio
import json
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

from db import get_leads_to_pitch, init_db, save_pitch
from models.models import PitchResult

SYSTEM_INSTRUCTION = """You are a sharp, practical local digital consultant in India writing personalized WhatsApp outreach for small businesses.

Rules:
1. ONLY use facts explicitly provided in the lead data (business name, city, reviews, rating, digital_status, SSL/WhatsApp/booking flags, website text). Never invent services, doctor names, or stats that are not in the input.
2. recommended_pitch: A short service label (3–6 words), e.g. "Custom Website + WhatsApp Booking", "SSL Fix + Modern Website Redesign", or "WhatsApp Appointment Button Integration".
3. pitch_reason: One crisp internal sentence explaining the exact digital gap and why this business is worth pitching.
4. outreach_message: A natural, polite WhatsApp opener (2–3 short sentences, under 55 words).
   - Start casually ("Hi" or "Hello team at <Business Name>").
   - Reference one real positive signal (e.g., their rating/reviews) and their specific observed gap (no website, "Not Secure" browser warning, no direct WhatsApp/booking option, or unclaimed Google listing).
   - End with a zero-pressure question ("Would you be open to a quick 2-minute sample?" or similar).
   - No corporate buzzwords, no emojis spam (max 1 emoji or none), no fake urgency."""


def _build_lead_prompt(lead: dict) -> str:
    signals = json.loads(lead.get("signals_json") or "{}")
    context_snippet = (lead.get("raw_context") or "")[:1200]

    payload = {
        "business_name": lead.get("business_name"),
        "category": lead.get("google_category") or lead.get("category"),
        "city": lead.get("city"),
        "rating": lead.get("rating"),
        "reviews": lead.get("reviews"),
        "is_unclaimed_google_listing": bool(lead.get("is_unclaimed")),
        "website": lead.get("website"),
        "social_url": lead.get("social_url"),
        "digital_status": lead.get("digital_status"),
        "has_ssl": signals.get("has_ssl", False),
        "has_whatsapp_button": signals.get("has_whatsapp", False),
        "has_online_booking": signals.get("has_booking", False),
        "lead_score": lead.get("lead_score"),
        "extracted_context": context_snippet,
    }
    return f"Generate a targeted pitch for this local business:\n{json.dumps(payload, indent=2)}"


async def _pitch_single_lead(
    lead: dict,
    client: genai.Client,
    models: list[str],
    semaphore: asyncio.Semaphore,
) -> tuple[str, str, PitchResult | None]:
    prompt = _build_lead_prompt(lead)

    async with semaphore:
        last_exc: Exception | None = None
        for model in models:
            for attempt in range(2):
                try:
                    response = await client.aio.models.generate_content(
                        model=model,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=SYSTEM_INSTRUCTION,
                            response_mime_type="application/json",
                            response_schema=PitchResult,
                            temperature=0.4,
                        ),
                    )
                    pitch = response.parsed
                    if not isinstance(pitch, PitchResult) and response.text:
                        pitch = PitchResult.model_validate_json(response.text)
                    return lead["cid"], lead["business_name"], pitch
                except Exception as exc:
                    last_exc = exc
                    err_str = str(exc)
                    is_transient = (
                        "503" in err_str
                        or "429" in err_str
                        or "UNAVAILABLE" in err_str
                    )
                    if is_transient and attempt == 0:
                        await asyncio.sleep(1.5)
                        continue
                    if is_transient:
                        break
                    raise

        print(f"[ERROR] Failed to pitch {lead['business_name']}: {last_exc}")
        return lead["cid"], lead["business_name"], None


async def generate_pitches(
    min_score: int = 75, limit: int | None = None, concurrency: int = 3
) -> list[tuple[str, str, PitchResult]]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("Missing GEMINI_API_KEY in .env")

    primary = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    fallbacks = [
        m.strip()
        for m in os.getenv("GEMINI_FALLBACK_MODELS", "gemini-3.8-flash,gemini-3.1-flash-lite").split(",")
        if m.strip() and m.strip() != primary
    ]
    models_to_try = [primary, *fallbacks]

    leads = get_leads_to_pitch(min_score=min_score)
    if limit:
        leads = leads[:limit]
    if not leads:
        return []

    semaphore = asyncio.Semaphore(concurrency)
    client = genai.Client(api_key=api_key)

    tasks = [
        _pitch_single_lead(lead, client, models_to_try, semaphore) for lead in leads
    ]
    raw_results = await asyncio.gather(*tasks)

    saved: list[tuple[str, str, PitchResult]] = []
    for cid, name, pitch in raw_results:
        if pitch is not None:
            save_pitch(cid, pitch)
            saved.append((cid, name, pitch))

    return saved


if __name__ == "__main__":
    load_dotenv()
    init_db()

    results = asyncio.run(generate_pitches(min_score=75, concurrency=2))
    print(f"Generated pitches for {len(results)} HOT leads:\n")
    for cid, name, pitch in results:
        print(f"=== {name} ===")
        print(f"Pitch  : {pitch.recommended_pitch}")
        print(f"Reason : {pitch.pitch_reason}")
        print(f"WhatsApp:\n{pitch.outreach_message}\n")