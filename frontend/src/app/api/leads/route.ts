import { NextRequest, NextResponse } from 'next/server';
import {
  INITIAL_LEADS,
  SECTORS,
  WORLD_LOCATIONS,
  generateDynamicLeads,
  resolveLocation,
  resolveSectorId,
} from '@/data/leadsData';
import { Lead, LeadStage, LeadTier, SearchQuery } from '@/types/lead';

function filterAndEnrichLeads(query: SearchQuery, dynamicCount = 4): Lead[] {
  const sectorId = resolveSectorId(query.sector);
  const locationText = query.location?.trim().toLowerCase() ?? '';
  const tierFilter = query.tier && query.tier !== 'all' ? query.tier : null;
  const stageFilter = query.stage && query.stage !== 'all' ? query.stage : null;
  const minScore = typeof query.minScore === 'number' ? query.minScore : 0;

  let results = INITIAL_LEADS.filter((lead) => {
    if (sectorId && lead.sector !== sectorId) return false;
    if (locationText) {
      const matchesCity = lead.city.toLowerCase().includes(locationText);
      const matchesCountry = lead.country.toLowerCase().includes(locationText);
      if (!matchesCity && !matchesCountry) return false;
    }
    if (tierFilter && lead.tier !== tierFilter) return false;
    if (stageFilter && lead.stage !== stageFilter) return false;
    if (lead.score < minScore) return false;
    return true;
  });

  // When a specific sector or location search yields few/no seed leads,
  // dynamically synthesize realistic leads for that exact sector + world place.
  if ((sectorId || locationText) && results.length < 3) {
    const generated = generateDynamicLeads(
      sectorId ?? query.sector,
      query.location,
      dynamicCount
    ).filter((lead) => {
      if (tierFilter && lead.tier !== tierFilter) return false;
      if (stageFilter && lead.stage !== stageFilter) return false;
      if (lead.score < minScore) return false;
      return true;
    });

    const seen = new Set(results.map((l) => l.id));
    for (const item of generated) {
      if (!seen.has(item.id)) {
        results = [...results, item];
        seen.add(item.id);
      }
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sector = searchParams.get('sector') ?? undefined;
  const location = searchParams.get('location') ?? undefined;
  const tier = (searchParams.get('tier') as LeadTier | 'all' | null) ?? undefined;
  const stage = (searchParams.get('stage') as LeadStage | 'all' | null) ?? undefined;
  const minScoreRaw = searchParams.get('minScore');
  const minScore = minScoreRaw ? Number(minScoreRaw) : undefined;

  const leads = filterAndEnrichLeads({
    sector,
    location,
    tier,
    stage,
    minScore: Number.isFinite(minScore) ? minScore : undefined,
  });

  const resolvedLocation = location ? resolveLocation(location) : null;

  return NextResponse.json({
    leads,
    total: leads.length,
    resolvedLocation,
    query: { sector: sector ?? 'all', location: location ?? '' },
    sectors: SECTORS,
    locations: WORLD_LOCATIONS,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SearchQuery & { count?: number };
    const count =
      typeof body.count === 'number' && body.count > 0 && body.count <= 12
        ? body.count
        : 4;

    const leads = filterAndEnrichLeads(body, count);
    const resolvedLocation = body.location ? resolveLocation(body.location) : null;

    return NextResponse.json({
      leads,
      total: leads.length,
      resolvedLocation,
      query: {
        sector: body.sector ?? 'all',
        location: body.location ?? '',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body' },
      { status: 400 }
    );
  }
}
