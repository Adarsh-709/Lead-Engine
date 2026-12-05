'use client';

import React, { useMemo } from 'react';
import { DatabaseZap, Flame, Radar, Sparkles } from 'lucide-react';
import { Lead } from '@/types/lead';
import { GlassMetricIcon } from '@/components/GlassIcons';

export interface PipelineStatsProps {
  leads: Lead[];
  isLoading?: boolean;
}

export default function PipelineStats({ leads, isLoading = false }: PipelineStatsProps) {
  const stats = useMemo(() => {
    const discovered = leads.length;
    const enriched = leads.filter((l) => l.stage !== 'Discovery').length;
    const hotLeads = leads.filter((l) => l.tier === 'HOT').length;
    const aiPitchesReady = leads.filter((l) => l.stage === 'AI Pitch').length;

    return [
      {
        id: 'discovered',
        label: 'Discovered',
        value: discovered,
        subtext: 'Active targets',
        icon: Radar,
        accentColor: '#38bdf8',
        glowColor: 'rgba(56, 189, 248, 0.45)',
      },
      {
        id: 'enriched',
        label: 'Enriched',
        value: enriched,
        subtext: 'Verified profiles',
        icon: DatabaseZap,
        accentColor: '#34d399',
        glowColor: 'rgba(52, 211, 153, 0.45)',
      },
      {
        id: 'hot',
        label: 'HOT Leads',
        value: hotLeads,
        subtext: 'Score 85+ intent',
        icon: Flame,
        accentColor: '#fb7185',
        glowColor: 'rgba(251, 113, 133, 0.45)',
      },
      {
        id: 'pitches',
        label: 'AI Pitches Ready',
        value: aiPitchesReady,
        subtext: 'Tailored outreach',
        icon: Sparkles,
        accentColor: '#a78bfa',
        glowColor: 'rgba(167, 139, 250, 0.45)',
      },
    ];
  }, [leads]);

  return (
    <section
      aria-label="Pipeline Statistics"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {stats.map((stat) => (
        <div
          key={stat.id}
          className="glass-panel flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition hover:border-white/25"
        >
          <GlassMetricIcon
            icon={stat.icon}
            accentColor={stat.accentColor}
            glowColor={stat.glowColor}
            size="sm"
            active={!isLoading && stat.value > 0}
          />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
            <div className="flex items-baseline gap-1.5">
              {isLoading ? (
                <span className="mt-0.5 inline-block h-6 w-10 animate-pulse rounded bg-white/10" />
              ) : (
                <span className="text-xl font-bold tracking-tight text-slate-50">
                  {stat.value}
                </span>
              )}
            </div>
            <p className="truncate text-[10px] text-slate-400/90">{stat.subtext}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
