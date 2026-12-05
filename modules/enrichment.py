import asyncio
import os
import re
import httpx
from crawl4ai import AsyncWebCrawler, BrowserConfig, CacheMode, CrawlerRunConfig
from dotenv import load_dotenv

from db import get_leads_by_status, init_db, save_enrichment
from models.models import EnrichmentResult
from modules.prefilters import clean_indian_phone, prefilter_lead

SERPER_SEARCH_URL = "https://google.serper.dev/search"

EMAIL_REGEX = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
IGNORED_EMAIL_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".css", ".js")
IGNORED_EMAIL_DOMAINS = (
    "example.com",
    "yourdomain.com",
    "sentry.io",
    "wixpress.com",
    "w3.org",
    "schema.org",
    "googleapis.com",
)

SOCIAL_URL_REGEX = re.compile(
    r"https?://(?:www\.|m\.)?(?:instagram\.com|facebook\.com)/[a-zA-Z0-9._/?=&%-]+"
)
SOCIAL_JUNK_PATHS = ("/sharer", "/share.php", "/intent", "/plugins/", "/tr?", "/p/share")

BOOKING_KEYWORDS = (
    "book appointment",
    "book now",
    "book a table",
    "book your",
    "reserve now",
    "schedule appointment",
    "calendly.com",
    "practo.com",
    "<form",
)

ACTIVE_DATE_KEYWORDS = ("hour", "day", "week", "1 month", "2 months", "3 months")


def _extract_email(text: str) -> str | None:
    for match in EMAIL_REGEX.findall(text):
        email = match.lower().strip(".")
        domain = email.split("@")[-1]
        if email.endswith(IGNORED_EMAIL_EXTS):
            continue
        if any(bad in domain for bad in IGNORED_EMAIL_DOMAINS):
            continue
        return email
    return None


def _extract_social_from_html(html: str) -> str | None:
    for match in SOCIAL_URL_REGEX.findall(html):
        lower = match.lower()
        if any(junk in lower for junk in SOCIAL_JUNK_PATHS):
            continue
        return match.rstrip(".,);'\"")
    return None


def _determine_digital_status(res: EnrichmentResult) -> str:
    if res.disqualifier:
        return res.disqualifier
    if res.site_type in ("real", "diy_subdomain"):
        if not res.site_reachable:
            return "broken_website"
        if res.site_type == "diy_subdomain":
            return "diy_subdomain"
        if not res.has_ssl:
            return "no_ssl"
        if not (res.has_whatsapp or res.has_booking):
            return "basic_website"
        return "modern_website"
    if res.site_type == "social" or res.social_url:
        return "social_only"
    if res.site_type == "directory":
        return "directory_only"
    return "no_website"


async def _search_social_presence(
    lead: dict, client: httpx.AsyncClient
) -> dict:
    """Fallback Serper /search lookup for leads without a working custom website."""
    api_key = os.getenv("SERPER_API_KEY")
    if not api_key:
        return {}

    name = lead["business_name"]
    city = lead["city"]
    payload = {
        "q": f'"{name}" "{city}" (site:instagram.com OR site:facebook.com)',
        "gl": "in",
        "hl": "en",
    }

    try:
        resp = await client.post(
            SERPER_SEARCH_URL,
            headers={"X-API-KEY": api_key, "Content-Type": "application/json"},
            json=payload,
        )
        resp.raise_for_status()
        organic = resp.json().get("organic", [])
    except Exception:
        return {}

    social_url = None
    is_active = False
    found_phone = None
    snippets: list[str] = []

    name_tokens = [w for w in re.findall(r"[a-z0-9]+", name.lower()) if len(w) > 2]

    for item in organic[:6]:
        title = item.get("title") or ""
        snippet = item.get("snippet") or ""
        link = item.get("link") or ""
        date_str = (item.get("date") or "").lower()
        combined = f"{title} {snippet}".lower()

        # Guard against name collisions (e.g. Orchard vs Orchid)
        if name_tokens and not any(tok in combined for tok in name_tokens[:2]):
            continue

        snippets.append(f"{title} — {snippet}")

        # 1. Direct clean FB/IG URL
        if not social_url and ("instagram.com/" in link or "facebook.com/" in link):
            if "google.com/goto" not in link:
                social_url = link

        # 2. Recover @handle from title even when link is masked by google.com/goto
        if not social_url:
            handle = re.search(r"@([a-zA-Z0-9._]{3,})", title)
            if handle:
                social_url = f"https://instagram.com/{handle.group(1)}"

        # 3. Check posting recency
        if any(k in date_str for k in ACTIVE_DATE_KEYWORDS):
            is_active = True

        # 4. Recover mobile number from snippet if Maps didn't have one
        if not found_phone:
            phone_match = re.search(r"(?:\+91[\s-]?)?[6-9]\d{9}", combined)
            if phone_match:
                cleaned, p_type = clean_indian_phone(phone_match.group(0))
                if p_type == "mobile":
                    found_phone = cleaned

    return {
        "social_url": social_url,
        "is_active_social": is_active,
        "found_phone": found_phone,
        "raw_context": "\n".join(snippets[:4])[:2500] if snippets else None,
    }


async def _crawl_website(
    url: str, crawler: AsyncWebCrawler, run_config: CrawlerRunConfig
) -> dict:
    try:
        result = await crawler.arun(url=url, config=run_config)
    except Exception:
        return {"site_reachable": False}

    html = result.html or ""
    markdown = str(result.markdown or "").strip()
    if not result.success or (len(markdown) < 40 and len(html) < 200):
        return {"site_reachable": False}

    final_url = result.url or url
    lower_html = html.lower()
    lower_md = markdown.lower()

    has_whatsapp = any(
        k in lower_html for k in ("wa.me/", "api.whatsapp.com", "whatsapp.com/send")
    )
    has_booking = any(
        k in lower_html or k in lower_md for k in BOOKING_KEYWORDS
    )

    clean_text = re.sub(r"\s+", " ", markdown).strip()[:2500]

    return {
        "site_reachable": True,
        "final_url": final_url,
        "has_ssl": final_url.lower().startswith("https://"),
        "has_whatsapp": has_whatsapp,
        "has_booking": has_booking,
        "email": _extract_email(f"{markdown}\n{html}"),
        "social_url": _extract_social_from_html(html),
        "raw_context": clean_text,
    }


async def enrich_single_lead(
    lead: dict,
    crawler: AsyncWebCrawler,
    run_config: CrawlerRunConfig,
    http_client: httpx.AsyncClient,
    semaphore: asyncio.Semaphore,
) -> EnrichmentResult:
    pre = prefilter_lead(lead)

    res = EnrichmentResult(
        cid=lead["cid"],
        clean_phone=pre["clean_phone"],
        phone_type=pre["phone_type"],
        site_type=pre["site_type"],
        disqualifier=pre["disqualifier"],
    )

    # Step 0: drop disqualified leads with zero network calls
    if res.disqualifier:
        res.digital_status = _determine_digital_status(res)
        return res

    if res.site_type == "social":
        res.social_url = lead.get("website")

    async with semaphore:
        if res.site_type in ("real", "diy_subdomain") and lead.get("website"):
            crawl_data = await _crawl_website(lead["website"], crawler, run_config)
            res.site_reachable = crawl_data.get("site_reachable", False)
            res.final_url = crawl_data.get("final_url")
            res.has_ssl = crawl_data.get("has_ssl", False)
            res.has_whatsapp = crawl_data.get("has_whatsapp", False)
            res.has_booking = crawl_data.get("has_booking", False)
            res.email = crawl_data.get("email")
            res.social_url = crawl_data.get("social_url")
            res.raw_context = crawl_data.get("raw_context")

        # Run social search if no website, directory/social-only, or website is broken
        if not res.site_reachable:
            social_data = await _search_social_presence(lead, http_client)
            if not res.social_url:
                res.social_url = social_data.get("social_url")
            res.is_active_social = social_data.get("is_active_social", False)
            if res.phone_type == "none" and social_data.get("found_phone"):
                res.clean_phone = social_data["found_phone"]
                res.phone_type = "mobile"
            if not res.raw_context:
                res.raw_context = social_data.get("raw_context")

    res.digital_status = _determine_digital_status(res)
    return res


async def enrich_new_leads(limit: int | None = None, concurrency: int = 3) -> list[EnrichmentResult]:
    leads = get_leads_by_status("new")
    if limit:
        leads = leads[:limit]
    if not leads:
        return []

    browser_cfg = BrowserConfig(headless=True, verbose=False)
    run_cfg = CrawlerRunConfig(
        cache_mode=CacheMode.BYPASS,
        page_timeout=20000,
        wait_until="domcontentloaded",
        verbose=False,
    )
    semaphore = asyncio.Semaphore(concurrency)

    async with AsyncWebCrawler(config=browser_cfg) as crawler:
        async with httpx.AsyncClient(timeout=15.0) as http_client:
            tasks = [
                enrich_single_lead(lead, crawler, run_cfg, http_client, semaphore)
                for lead in leads
            ]
            results = await asyncio.gather(*tasks)

    for res in results:
        save_enrichment(res)

    return results


if __name__ == "__main__":
    load_dotenv()
    init_db()

    # Safe test on just 4 leads first (fast + minimal credits)
    enriched = asyncio.run(enrich_new_leads(limit=4, concurrency=2))
    print(f"Enriched {len(enriched)} leads:\n")
    for r in enriched:
        print(
            f"- CID {r.cid} | status={r.digital_status} | "
            f"phone={r.clean_phone} ({r.phone_type}) | "
            f"ssl={r.has_ssl} | wa={r.has_whatsapp} | booking={r.has_booking} | "
            f"email={r.email} | social={r.social_url}"
        )