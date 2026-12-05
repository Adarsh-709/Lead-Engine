'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Flame,
  Globe,
  Mail,
  MapPin,
  Phone,
  Snowflake,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { Lead, LeadTier } from '@/types/lead';
import { SECTORS } from '@/data/leadsData';

export interface LeadResultsPanelProps {
  leads: Lead[];
  isLoading: boolean;
  selectedSector: string;
  locationQuery: string;
  onSelectLead?: (lead: Lead) => void;
}

const TIER_STYLES: Record<
  LeadTier,
  { badge: string; icon: React.ReactNode; bar: string }
> = {
  HOT: {
    badge:
      'bg-rose-500/20 text-rose-200 border-rose-400/40 shadow-[0_0_16px_rgba(244,63,94,0.25)]',
    icon: <Flame className="h-3.5 w-3.5 text-rose-400" />,
    bar: 'from-rose-500 to-amber-400',
  },
  WARM: {
    badge:
      'bg-amber-500/20 text-amber-200 border-amber-400/40 shadow-[0_0_14px_rgba(245,158,11,0.2)]',
    icon: <Sun className="h-3.5 w-3.5 text-amber-300" />,
    bar: 'from-amber-400 to-yellow-300',
  },
  COLD: {
    badge:
      'bg-sky-500/20 text-sky-200 border-sky-400/40 shadow-[0_0_14px_rgba(56,189,248,0.2)]',
    icon: <Snowflake className="h-3.5 w-3.5 text-sky-300" />,
    bar: 'from-sky-400 to-indigo-400',
  },
};

function escapeCsvField(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadLeadsCsv(leads: Lead[]) {
  const headers = [
    'ID',
    'Company',
    'Sector',
    'City',
    'Country',
    'Score',
    'Tier',
    'Stage',
    'Employees',
    'Website',
    'Email',
    'Phone',
    'Tech Stack',
    'AI Pitch',
  ];

  const rows = leads.map((lead) =>
    [
      lead.id,
      lead.name,
      lead.sector,
      lead.city,
      lead.country,
      lead.score,
      lead.tier,
      lead.stage,
      lead.employeeCount,
      lead.website,
      lead.email,
      lead.phone,
      lead.techStack.join(' | '),
      lead.aiPitch,
    ]
      .map(escapeCsvField)
      .join(',')
  );

  const csvContent = [headers.map(escapeCsvField).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `leadgen-spatial-leads-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function LeadResultsPanel({
  leads,
  isLoading,
  selectedSector,
  locationQuery,
  onSelectLead,
}: LeadResultsPanelProps) {
  const [tierFilter, setTierFilter] = useState<LeadTier | 'ALL'>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sectorLookup = useMemo(() => {
    const map = new Map<string, { label: string; accentColor: string }>();
    for (const s of SECTORS) {
      map.set(s.id, { label: s.label, accentColor: s.accentColor });
    }
    return map;
  }, []);

  const filteredLeads = useMemo(() => {
    if (tierFilter === 'ALL') return leads;
    return leads.filter((l) => l.tier === tierFilter);
  }, [leads, tierFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPitch = async (e: React.MouseEvent, lead: Lead) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(lead.aiPitch);
      setCopiedId(lead.id);
      setTimeout(() => {
        setCopiedId((current) => (current === lead.id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable in non-secure context; ignore gracefully
    }
  };

  return (
    <aside
      aria-label="Discovered Leads"
      className="glass-panel flex h-full max-h-[540px] lg:max-h-full w-full flex-col overflow-hidden rounded-2xl"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-slate-100">
              Lead Intelligence Feed
            </h2>
            <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-200">
              {filteredLeads.length}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {selectedSector === 'all'
              ? 'All Sectors'
              : sectorLookup.get(selectedSector)?.label ?? selectedSector}
            {locationQuery.trim() ? ` • ${locationQuery.trim()}` : ' • Global'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadLeadsCsv(filteredLeads)}
          disabled={filteredLeads.length === 0 || isLoading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Tier Filter Pills */}
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2">
        {(['ALL', 'HOT', 'WARM', 'COLD'] as const).map((tier) => {
          const active = tierFilter === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                active
                  ? 'border border-sky-400/50 bg-sky-500/25 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
              }`}
            >
              {tier}
            </button>
          );
        })}
      </div>

      {/* Lead List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-xl border border-white/10 bg-white/5 p-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-40 rounded bg-white/10" />
                <div className="h-5 w-14 rounded-full bg-white/10" />
              </div>
              <div className="mt-2.5 h-3 w-28 rounded bg-white/10" />
              <div className="mt-3 flex gap-1.5">
                <div className="h-5 w-16 rounded bg-white/10" />
                <div className="h-5 w-16 rounded bg-white/10" />
              </div>
            </div>
          ))
        ) : filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-10 text-center">
            <Building2 className="h-8 w-8 text-slate-500" />
            <p className="mt-2.5 text-sm font-medium text-slate-300">
              No leads match this filter
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try switching tiers, selecting a sector, or searching another city.
            </p>
          </div>
        ) : (
          filteredLeads.map((lead) => {
            const tierMeta = TIER_STYLES[lead.tier];
            const sectorMeta = sectorLookup.get(lead.sector);
            const isExpanded = Boolean(expandedIds[lead.id]);

            return (
              <div
                key={lead.id}
                onClick={() => onSelectLead?.(lead)}
                className="group cursor-pointer rounded-xl border border-white/10 bg-slate-900/55 p-3.5 transition hover:border-sky-400/35 hover:bg-slate-900/80"
              >
                {/* Top row: Name + Tier */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-100 group-hover:text-sky-200">
                      {lead.name}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-500" />
                        {lead.city}, {lead.country}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-slate-500" />
                        {lead.employeeCount}
                      </span>
                      {sectorMeta && (
                        <span
                          className="inline-flex items-center gap-1 font-medium"
                          style={{ color: sectorMeta.accentColor }}
                        >
                          {sectorMeta.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tierMeta.badge}`}
                    >
                      {tierMeta.icon}
                      {lead.tier} · {lead.score}
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                      {lead.stage}
                    </span>
                  </div>
                </div>

                {/* Score progress bar */}
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${tierMeta.bar}`}
                    style={{ width: `${Math.min(100, Math.max(0, lead.score))}%` }}
                  />
                </div>

                {/* Contact details */}
                <div className="mt-2.5 grid grid-cols-1 gap-1 text-[11px] text-slate-300 sm:grid-cols-2">
                  <a
                    href={lead.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 truncate text-sky-300 hover:underline"
                  >
                    <Globe className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {lead.website.replace(/^https?:\/\//, '')}
                    </span>
                  </a>
                  <a
                    href={`mailto:${lead.email}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 truncate text-slate-300 hover:text-white"
                  >
                    <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="truncate">{lead.email}</span>
                  </a>
                  <span className="inline-flex items-center gap-1.5 truncate text-slate-400 sm:col-span-2">
                    <Phone className="h-3 w-3 shrink-0 text-slate-500" />
                    {lead.phone}
                  </span>
                </div>

                {/* Tech Stack */}
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {lead.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Expandable AI Pitch */}
                <div className="mt-2.5 border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(lead.id);
                    }}
                    className="flex w-full items-center justify-between text-left text-[11px] font-medium text-violet-300 transition hover:text-violet-200"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                      AI Pitch Preview
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 rounded-lg border border-violet-400/20 bg-violet-950/30 p-2.5 text-xs leading-relaxed text-slate-200"
                    >
                      <p>{lead.aiPitch}</p>
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => handleCopyPitch(e, lead)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-medium text-slate-200 transition hover:bg-white/20"
                        >
                          {copiedId === lead.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy Pitch
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
