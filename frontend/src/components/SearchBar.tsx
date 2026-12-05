'use client';

import React from 'react';
import { Loader2, MapPin, Rocket, Search, X } from 'lucide-react';
import { SectorId, SectorInfo, WorldLocation } from '@/types/lead';
import { GlassSectorIcon } from '@/components/GlassIcons';

export interface SearchBarProps {
  sectors: SectorInfo[];
  locations: WorldLocation[];
  selectedSector: SectorId | 'all';
  locationInput: string;
  isLoading: boolean;
  onSelectSector: (sector: SectorId | 'all') => void;
  onLocationInputChange: (value: string) => void;
  onSelectCityChip: (loc: WorldLocation) => void;
  onClearLocation: () => void;
  onLaunchDiscovery: () => void;
}

export default function SearchBar({
  sectors,
  locations,
  selectedSector,
  locationInput,
  isLoading,
  onSelectSector,
  onLocationInputChange,
  onSelectCityChip,
  onClearLocation,
  onLaunchDiscovery,
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunchDiscovery();
  };

  return (
    <div className="glass-panel w-full rounded-2xl p-3.5 sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        {/* Location input */}
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
          <input
            type="text"
            value={locationInput}
            onChange={(e) => onLocationInputChange(e.target.value)}
            placeholder="Search any city or country in the world (e.g. London, Tokyo, Zurich)..."
            aria-label="Search world location"
            className="w-full rounded-xl border border-white/15 bg-slate-950/60 py-2.5 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-400 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
          />
          {locationInput && (
            <button
              type="button"
              onClick={onClearLocation}
              aria-label="Clear location"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Launch Discovery CTA */}
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-300/40 bg-gradient-to-r from-sky-500/80 via-cyan-500/80 to-indigo-500/80 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(56,189,248,0.35)] transition hover:from-sky-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Discovering...
            </>
          ) : (
            <>
              <Rocket className="h-4 w-4" />
              Launch Discovery
            </>
          )}
        </button>
      </form>

      {/* Sector 3D Glassmorphism Icon Pills */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectSector('all')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            selectedSector === 'all'
              ? 'border-sky-400/50 bg-sky-500/20 text-sky-100 shadow-[0_0_18px_rgba(56,189,248,0.22)]'
              : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.08]'
          }`}
        >
          <GlassSectorIcon sector="all" size="sm" active={selectedSector === 'all'} />
          <span>All Sectors</span>
        </button>

        {sectors.map((sector) => {
          const active = selectedSector === sector.id;
          return (
            <button
              key={sector.id}
              type="button"
              onClick={() => onSelectSector(sector.id)}
              title={sector.description}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-white/35 bg-white/15 text-white shadow-[0_0_20px_rgba(255,255,255,0.12)]'
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.08]'
              }`}
            >
              <GlassSectorIcon sector={sector.id} size="sm" active={active} />
              <span>{sector.label}</span>
            </button>
          );
        })}
      </div>

      {/* Quick-Jump World City Chips */}
      <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pt-0.5">
        <span className="inline-flex shrink-0 items-center gap-1 pr-1 text-[11px] font-medium text-slate-400">
          <Search className="h-3 w-3 text-slate-500" />
          Hubs:
        </span>
        {locations.map((loc) => {
          const isMatch =
            locationInput.trim().toLowerCase() === loc.city.toLowerCase();
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => onSelectCityChip(loc)}
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                isMatch
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-sky-400/40 hover:bg-sky-500/15 hover:text-sky-100'
              }`}
            >
              {loc.city}
            </button>
          );
        })}
      </div>
    </div>
  );
}
