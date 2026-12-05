import re
from urllib.parse import urlparse

SOCIAL_DOMAINS = {
    "instagram.com",
    "facebook.com",
    "fb.com",
    "linktr.ee",
    "youtube.com",
    "youtu.be",
    "wa.me",
    "whatsapp.com",
    "linkedin.com",
    "x.com",
    "twitter.com",
}

DIRECTORY_DOMAINS = {
    "justdial.com",
    "sulekha.com",
    "indiamart.com",
    "practo.com",
    "lybrate.com",
    "zomato.com",
    "swiggy.com",
    "booking.com",
    "makemytrip.com",
    "goibibo.com",
    "airbnb.com",
    "airbnb.co.in",
    "tripadvisor.com",
    "tripadvisor.in",
    "fusionstays.com",
    "homestaying.in",
    "magicpin.in",
    "stayapart.com",
    "agoda.com",
    "oyorooms.com",
}

DIY_SUBDOMAINS = (
    ".lovable.app",
    ".vercel.app",
    ".netlify.app",
    ".wixsite.com",
    ".wordpress.com",
    ".blogspot.com",
    ".business.site",
    ".weebly.com",
    ".carrd.co",
    ".my.canva.site",
    ".github.io",
    ".pages.dev",
)

COMPETITOR_KEYWORDS = (
    "marketing agency",
    "advertising agency",
    "digital marketing",
    "web designer",
    "web development",
    "software company",
    "it services",
    "seo",
    "branding agency",
    "social media agency",
)

CHAIN_BLOCKLIST = (
    "domino's",
    "dominos",
    "mcdonald's",
    "kfc",
    "starbucks",
    "tanishq",
    "oyo",
    "apollo pharmacy",
    "lenskart",
)


def _matches_domain(host: str, domains: set[str]) -> bool:
    return any(host == d or host.endswith(f".{d}") for d in domains)


def clean_indian_phone(phone: str | None) -> tuple[str | None, str]:
    """Return (normalized_number, phone_type) where phone_type is 'mobile', 'landline', or 'none'."""
    if not phone:
        return None, "none"

    digits = re.sub(r"\D", "", phone)
    if not digits:
        return None, "none"

    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]

    if len(digits) == 10 and digits[0] in "6789":
        return f"91{digits}", "mobile"

    if 8 <= len(digits) <= 11:
        return digits, "landline"

    return None, "none"


def classify_website(url: str | None) -> str:
    """Return 'none', 'social', 'directory', 'diy_subdomain', or 'real'."""
    if not url or not url.strip():
        return "none"

    cleaned = url.strip()
    if not cleaned.startswith(("http://", "https://")):
        cleaned = f"https://{cleaned}"

    host = urlparse(cleaned).netloc.lower().split(":")[0].removeprefix("www.")
    if not host:
        return "none"

    if _matches_domain(host, SOCIAL_DOMAINS):
        return "social"
    if _matches_domain(host, DIRECTORY_DOMAINS):
        return "directory"
    if host.endswith(DIY_SUBDOMAINS):
        return "diy_subdomain"

    return "real"


def check_disqualifier(lead: dict, phone_type: str, site_type: str) -> str | None:
    """Return a disqualifier reason string, or None if the lead passes Step 0."""
    text = f"{lead.get('google_category') or ''} {lead.get('business_name') or ''}".lower()

    for keyword in COMPETITOR_KEYWORDS:
        if re.search(rf"\b{re.escape(keyword)}\b", text):
            return f"competitor:{keyword}"

    for chain in CHAIN_BLOCKLIST:
        if re.search(rf"\b{re.escape(chain)}\b", text):
            return f"chain:{chain}"

    if phone_type == "none" and site_type == "none":
        return "no_contact_channel"

    return None


def prefilter_lead(lead: dict) -> dict:
    """Run all Step 0 checks on a single lead row from SQLite."""
    clean_phone, phone_type = clean_indian_phone(lead.get("phone"))
    site_type = classify_website(lead.get("website"))
    disqualifier = check_disqualifier(lead, phone_type, site_type)

    return {
        "clean_phone": clean_phone,
        "phone_type": phone_type,
        "site_type": site_type,
        "disqualifier": disqualifier,
    }


if __name__ == "__main__":
    print("Phone tests:")
    for raw in ["+91 97752 65471", "097359 15100", "+91 353 355 6992", None]:
        print(f"  {raw!r} -> {clean_indian_phone(raw)}")

    print("\nWebsite tests:")
    for url in [
        None,
        "https://www.facebook.com/profile.php?id=123",
        "https://www.fusionstays.com/room/orchard-homestay-sittong/",
        "https://teaviewhomestay.lovable.app/",
        "http://www.siliguridental.in/",
    ]:
        print(f"  {url!r} -> {classify_website(url)}")

    print("\nDisqualifier tests:")
    samples = [
        {"business_name": "Good Fellow Consultancy", "google_category": "Marketing agency"},
        {"business_name": "Seoul Kitchen", "google_category": "Restaurant"},
        {"business_name": "Ghost Shop", "google_category": "Cafe"},
    ]
    for sample in samples:
        p_type = "none" if sample["business_name"] == "Ghost Shop" else "mobile"
        s_type = "none" if sample["business_name"] == "Ghost Shop" else "real"
        print(f"  {sample['business_name']} -> {check_disqualifier(sample, p_type, s_type)}")