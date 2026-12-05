from pydantic import BaseModel


class RawLead(BaseModel):
    cid: str
    business_name: str
    category: str
    city: str
    google_category: str | None = None
    address: str | None = None
    phone: str | None = None
    website: str | None = None
    rating: float | None = None
    reviews: int = 0
    is_unclaimed: bool = False


class EnrichmentResult(BaseModel):
    cid: str
    clean_phone: str | None = None
    phone_type: str = "none"
    site_type: str = "none"
    disqualifier: str | None = None
    site_reachable: bool = False
    final_url: str | None = None
    has_ssl: bool = False
    has_whatsapp: bool = False
    has_booking: bool = False
    email: str | None = None
    social_url: str | None = None
    is_active_social: bool = False
    digital_status: str = "no_website"
    raw_context: str | None = None

class PitchResult(BaseModel):
    recommended_pitch: str
    pitch_reason: str
    outreach_message: str