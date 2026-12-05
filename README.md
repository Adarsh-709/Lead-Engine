# Lead-Engine

**Lead-Engine** is a full-stack B2B lead intelligence platform combining a **Python 5-stage lead generation pipeline** with a **Next.js frontend**.

- **Live Frontend (Vercel):** https://frontend-eight-ebon-20.vercel.app

---

## Project Architecture

```
lead-gen/
├── main.py                  # Async 5-stage Python pipeline orchestrator
├── db.py                    # SQLite persistence layer (leads.db)
├── models/
│   └── models.py            # Pydantic data models (RawLead, EnrichmentResult, PitchResult)
├── modules/
│   ├── discovery.py         # Stage 1: Business discovery by category & city
│   ├── enrichment.py        # Stage 2: Website, contact & digital signal enrichment
│   ├── prefilters.py        # Lead qualification & disqualifier filtering
│   ├── scoring.py           # Stage 3: Tiered lead scoring (HOT / WARM / COLD)
│   ├── ai_pitch.py          # Stage 4: Personalized AI pitch generation
│   └── export.py            # Stage 5: CSV export (leads_export.csv)
└── frontend/                # Next.js 16 App Router + Three.js spatial UI
    └── src/
        ├── app/
        │   ├── api/leads/route.ts   # GET/POST lead filtering & dynamic generation API
        │   ├── globals.css          # Dark spatial theme & glassmorphism utilities
        │   ├── layout.tsx           # Root layout
        │   └── page.tsx             # Full-viewport 3D spatial dashboard
        ├── components/
        │   ├── Globe3D.tsx          # Interactive Three.js WebGL 3D globe & city beacons
        │   ├── GlassIcons.tsx       # 3D frosted-glass sector & metric icon badges
        │   ├── SearchBar.tsx        # Sector pills & global city/country search bar
        │   ├── PipelineStats.tsx    # Live glassmorphic pipeline HUD counters
        │   └── LeadResultsPanel.tsx # Lead cards, AI pitch previews & CSV export
        ├── data/
        │   └── leadsData.ts         # 8 sectors, 12 global hubs, seed & dynamic leads
        └── types/
            └── lead.ts              # TypeScript interfaces (Lead, SectorInfo, WorldLocation)
```

---

## Backend Pipeline (`main.py`, `db.py`, `modules/`)

The Python pipeline (`run_pipeline` in `main.py`) executes five sequential stages backed by SQLite (`leads.db` via `db.py`):

1. **Discovery (`modules/discovery.py`)** — Searches businesses by category and city, storing deduplicated `RawLead` records in SQLite with status `new`.
2. **Enrichment (`modules/enrichment.py`, `modules/prefilters.py`)** — Concurrently enriches `new` leads with clean phone numbers, email addresses, social URLs, website/digital signals, and disqualifier checks.
3. **Scoring (`modules/scoring.py`)** — Scores enriched leads and assigns a `lead_tier` (`HOT`, `WARM`, or `COLD`).
4. **AI Pitch Generation (`modules/ai_pitch.py`)** — Generates tailored `recommended_pitch`, `pitch_reason`, and `outreach_message` for leads meeting the minimum score threshold (default `min_pitch_score=75`).
5. **Export (`modules/export.py`)** — Exports pitched leads to `leads_export.csv`.

### Running the Python Pipeline

```bash
python main.py
```

Ensure your `.env` file is configured with the required API credentials before running.

---

## Frontend (`frontend/`)

Built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Three.js**, and **Lucide React** in a dark spatial glassmorphism theme:

- **Interactive 3D Globe (`Globe3D.tsx`)**: Direct Three.js WebGL sphere with drag-to-rotate, scroll-to-zoom, smooth damping, atmospheric rim glow, and pulsing city beacons across 12 global hubs (San Francisco, New York, London, Berlin, Tokyo, Singapore, Dubai, Sydney, Bangalore, Toronto, Sao Paulo, Paris) plus any custom searched location.
- **3D Glassmorphism Icons (`GlassIcons.tsx`)**: Layered frosted-glass icon badges (`GlassSectorIcon`, `GlassMetricIcon`) with specular highlights and neon sector accents across 8 sectors (`saas`, `fintech`, `healthcare`, `ai-robotics`, `ecommerce`, `real-estate`, `hospitality`, `cleantech`).
- **Sector & Global Place Search (`SearchBar.tsx`)**: Filter by sector and jump to any city/country worldwide, triggering `GET /api/leads` and rotating the 3D globe to the target coordinates.
- **Lead Intelligence & CSV Export (`PipelineStats.tsx`, `LeadResultsPanel.tsx`)**: Live HUD metrics (Discovered, Enriched, HOT Leads, AI Pitches Ready), expandable AI pitch previews, tech stack tags, and one-click CSV download.
- **Leads API (`src/app/api/leads/route.ts`)**: `GET` and `POST` endpoints supporting `sector`, `location`, `tier`, `stage`, and `minScore` parameters, filtering seed leads and dynamically synthesizing realistic leads for any searched sector + world location.

### Setup & Run Commands

```bash
cd frontend
npm install
npm run dev
```

For production builds and verification:

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build
npm run start
```
