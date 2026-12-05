'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Globe2, RotateCcw, Sparkles } from 'lucide-react';
import { Lead, SectorId, WorldLocation } from '@/types/lead';
import {
  INITIAL_LEADS,
  SECTORS,
  WORLD_LOCATIONS,
  resolveLocation,
} from '@/data/leadsData';
import { Globe3D } from '@/components/Globe3D';
import LandingHero from '@/components/LandingHero';
import SearchBar from '@/components/SearchBar';
import PipelineStats from '@/components/PipelineStats';
import LeadResultsPanel from '@/components/LeadResultsPanel';

interface LeadsApiResponse {
  leads: Lead[];
  total: number;
  resolvedLocation: WorldLocation | null;
}

export default function HomePage() {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [selectedSector, setSelectedSector] = useState<SectorId | 'all'>('all');
  const [locationInput, setLocationInput] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<WorldLocation | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Include any dynamically resolved custom city in the globe markers so the
  // 3D globe always displays a beacon for searched places outside the 12 hubs.
  const globeLocations = useMemo(() => {
    if (!selectedLocation) return WORLD_LOCATIONS;
    const exists = WORLD_LOCATIONS.some((loc) => loc.id === selectedLocation.id);
    return exists ? WORLD_LOCATIONS : [...WORLD_LOCATIONS, selectedLocation];
  }, [selectedLocation]);

  const fetchLeads = useCallback(
    async (sector: SectorId | 'all', locationQuery: string) => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams();
        if (sector !== 'all') {
          params.set('sector', sector);
        }
        const trimmedLocation = locationQuery.trim();
        if (trimmedLocation) {
          params.set('location', trimmedLocation);
        }

        const res = await fetch(`/api/leads?${params.toString()}`, {
          method: 'GET',
          cache: 'no-store',
        });

        if (!res.ok) {
          throw new Error(`Discovery request failed (${res.status})`);
        }

        const data = (await res.json()) as LeadsApiResponse;
        setLeads(data.leads);

        if (trimmedLocation) {
          setSelectedLocation(
            data.resolvedLocation ?? resolveLocation(trimmedLocation)
          );
        } else {
          setSelectedLocation(null);
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to fetch leads'
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleSelectSector = useCallback(
    (sector: SectorId | 'all') => {
      setSelectedSector(sector);
      void fetchLeads(sector, locationInput);
    },
    [fetchLeads, locationInput]
  );

  const handleSelectCityChip = useCallback(
    (loc: WorldLocation) => {
      setLocationInput(loc.city);
      setSelectedLocation(loc);
      void fetchLeads(selectedSector, loc.city);
    },
    [fetchLeads, selectedSector]
  );

  const handleGlobeSelectLocation = useCallback(
    (loc: WorldLocation) => {
      setLocationInput(loc.city);
      setSelectedLocation(loc);
      void fetchLeads(selectedSector, loc.city);
    },
    [fetchLeads, selectedSector]
  );

  const handleClearLocation = useCallback(() => {
    setLocationInput('');
    setSelectedLocation(null);
    void fetchLeads(selectedSector, '');
  }, [fetchLeads, selectedSector]);

  const handleLaunchDiscovery = useCallback(() => {
    void fetchLeads(selectedSector, locationInput);
  }, [fetchLeads, locationInput, selectedSector]);

  const handleResetAll = useCallback(() => {
    setSelectedSector('all');
    setLocationInput('');
    setSelectedLocation(null);
    void fetchLeads('all', '');
  }, [fetchLeads]);

  const handleSelectLead = useCallback((lead: Lead) => {
    const matched = WORLD_LOCATIONS.find(
      (loc) => loc.city.toLowerCase() === lead.city.toLowerCase()
    );
    setSelectedLocation(
      matched ?? {
        id: lead.city.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        city: lead.city,
        country: lead.country,
        region: 'Global',
        lat: lead.lat,
        lng: lead.lng,
        timezone: 'UTC',
      }
    );
  }, []);

  const handleStartWithAI = useCallback(() => {
    const el = document.getElementById('explorer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <main className="relative w-full overflow-x-hidden">
      {/* Above-the-Fold Landing Hero */}
      <LandingHero onStartWithAI={handleStartWithAI} />

      {/* Below-the-Fold Interactive 3D Globe & Glassmorphism Sector Lead Explorer */}
      <section
        id="explorer"
        aria-label="Interactive 3D Spatial Lead Explorer"
        className="relative min-h-screen w-full overflow-x-hidden border-t border-white/10 lg:h-screen lg:overflow-hidden"
      >
        {/* Full-Viewport Interactive 3D Globe Centerpiece */}
        <div className="relative h-[430px] w-full lg:absolute lg:inset-0 lg:h-full">
          <Globe3D
            locations={globeLocations}
            selectedLocation={selectedLocation}
            activeSector={selectedSector}
            leads={leads}
            onSelectLocation={handleGlobeSelectLocation}
            className="h-full w-full"
          />
        </div>

        {/* Floating Spatial HUD Overlay */}
        <div className="pointer-events-none relative z-10 flex min-h-screen flex-col justify-between gap-3 p-3 sm:p-4 lg:h-screen lg:p-5">
          {/* Top Row: Explorer Header + Pipeline Stats */}
          <header className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="pointer-events-auto glass-panel inline-flex items-center justify-between gap-4 rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="glass-icon-3d flex h-9 w-9 items-center justify-center rounded-xl text-sky-300">
                  <Globe2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold tracking-tight text-white sm:text-base">
                      Spatial Lead Explorer
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      LIVE 3D
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Global AI Lead Discovery, Scoring &amp; Pitch Intelligence
                  </p>
                </div>
              </div>

              {(selectedSector !== 'all' || locationInput.trim() !== '') && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex-1 xl:max-w-3xl">
              <PipelineStats leads={leads} isLoading={isLoading} />
            </div>
          </header>

          {/* Main Workspace: Left Search + Open 3D Globe Center, Right Lead Results */}
          <div className="flex flex-1 flex-col gap-3 lg:min-h-0 lg:flex-row lg:items-stretch lg:justify-between">
            {/* Left / Center column: SearchBar anchored top-left, leaving globe open below */}
            <div className="pointer-events-none flex flex-col justify-between gap-3 lg:w-[58%] xl:w-[62%]">
              <div className="pointer-events-auto max-w-3xl">
                <SearchBar
                  sectors={SECTORS}
                  locations={WORLD_LOCATIONS}
                  selectedSector={selectedSector}
                  locationInput={locationInput}
                  isLoading={isLoading}
                  onSelectSector={handleSelectSector}
                  onLocationInputChange={setLocationInput}
                  onSelectCityChip={handleSelectCityChip}
                  onClearLocation={handleClearLocation}
                  onLaunchDiscovery={handleLaunchDiscovery}
                />

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-2 rounded-xl border border-rose-400/40 bg-rose-950/70 px-3.5 py-2 text-xs text-rose-200 backdrop-blur-md"
                  >
                    {errorMessage}
                  </div>
                )}
              </div>

              {/* Subtle spatial hint pill at bottom-left on desktop */}
              <div className="pointer-events-auto hidden w-fit items-center gap-2 rounded-full border border-white/10 bg-slate-950/55 px-3.5 py-1.5 text-[11px] text-slate-300 backdrop-blur-md lg:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  Drag globe to orbit · Scroll to zoom · Click any city beacon to
                  discover leads
                </span>
                {selectedLocation && (
                  <span className="ml-1 rounded-full bg-sky-500/20 px-2 py-0.5 font-medium text-sky-200">
                    Focus: {selectedLocation.city}
                  </span>
                )}
              </div>
            </div>

            {/* Right column: Lead Results Panel */}
            <div className="pointer-events-auto w-full lg:h-full lg:min-h-0 lg:w-[420px] xl:w-[450px]">
              <LeadResultsPanel
                leads={leads}
                isLoading={isLoading}
                selectedSector={selectedSector}
                locationQuery={locationInput}
                onSelectLead={handleSelectLead}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
