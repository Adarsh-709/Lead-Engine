'use client';

import React, { useState, useCallback } from 'react';
import {
  Cloud,
  Landmark,
  HeartPulse,
  Cpu,
  ShoppingBag,
  Building2,
  ConciergeBell,
  Leaf,
  Globe,
  type LucideIcon,
} from 'lucide-react';
import { SectorId } from '@/types/lead';

export interface SectorMetaEntry {
  id: SectorId | 'all';
  label: string;
  accentColor: string;
  glowColor: string;
  Icon: LucideIcon;
}

export const SECTOR_META: Record<SectorId, SectorMetaEntry> = {
  saas: {
    id: 'saas',
    label: 'B2B SaaS',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    Icon: Cloud,
  },
  fintech: {
    id: 'fintech',
    label: 'FinTech',
    accentColor: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.45)',
    Icon: Landmark,
  },
  healthcare: {
    id: 'healthcare',
    label: 'HealthTech',
    accentColor: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.45)',
    Icon: HeartPulse,
  },
  'ai-robotics': {
    id: 'ai-robotics',
    label: 'AI & Robotics',
    accentColor: '#a78bfa',
    glowColor: 'rgba(167, 139, 250, 0.45)',
    Icon: Cpu,
  },
  ecommerce: {
    id: 'ecommerce',
    label: 'E-Commerce',
    accentColor: '#fb923c',
    glowColor: 'rgba(251, 146, 60, 0.45)',
    Icon: ShoppingBag,
  },
  'real-estate': {
    id: 'real-estate',
    label: 'PropTech',
    accentColor: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.45)',
    Icon: Building2,
  },
  hospitality: {
    id: 'hospitality',
    label: 'Hospitality',
    accentColor: '#2dd4bf',
    glowColor: 'rgba(45, 212, 191, 0.45)',
    Icon: ConciergeBell,
  },
  cleantech: {
    id: 'cleantech',
    label: 'CleanTech',
    accentColor: '#4ade80',
    glowColor: 'rgba(74, 222, 128, 0.45)',
    Icon: Leaf,
  },
};

export const ALL_SECTOR_META: SectorMetaEntry = {
  id: 'all',
  label: 'All Sectors',
  accentColor: '#60a5fa',
  glowColor: 'rgba(96, 165, 250, 0.45)',
  Icon: Globe,
};

export function getSectorMeta(sector: SectorId | 'all'): SectorMetaEntry {
  if (sector === 'all') return ALL_SECTOR_META;
  return SECTOR_META[sector] ?? ALL_SECTOR_META;
}

type IconSize = 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<IconSize, { box: string; icon: number; radius: string }> = {
  sm: { box: 'w-8 h-8', icon: 15, radius: 'rounded-xl' },
  md: { box: 'w-11 h-11', icon: 20, radius: 'rounded-2xl' },
  lg: { box: 'w-14 h-14', icon: 26, radius: 'rounded-2xl' },
};

interface TiltState {
  rotateX: number;
  rotateY: number;
  hovered: boolean;
  glareX: number;
  glareY: number;
}

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  hovered: false,
  glareX: 25,
  glareY: 20,
};

function useGlassTilt() {
  const [tilt, setTilt] = useState<TiltState>(INITIAL_TILT);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 22,
      rotateY: (x - 0.5) * 22,
      hovered: true,
      glareX: Math.round(x * 100),
      glareY: Math.round(y * 100),
    });
  }, []);

  const onMouseLeave = useCallback(() => {
    setTilt(INITIAL_TILT);
  }, []);

  return { tilt, onMouseMove, onMouseLeave };
}

export interface GlassBadgeShellProps {
  accentColor: string;
  glowColor: string;
  size?: IconSize;
  active?: boolean;
  showGlow?: boolean;
  className?: string;
  children: React.ReactNode;
}

function GlassBadgeShell({
  accentColor,
  glowColor,
  size = 'md',
  active = false,
  showGlow = true,
  className = '',
  children,
}: GlassBadgeShellProps) {
  const { tilt, onMouseMove, onMouseLeave } = useGlassTilt();
  const dims = SIZE_MAP[size];
  const isLit = active || tilt.hovered;

  return (
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`relative inline-flex items-center justify-center select-none ${dims.box} ${className}`}
      style={{ perspective: '500px' }}
    >
      {/* Back ambient neon glow */}
      {showGlow && (
        <div
          aria-hidden="true"
          className={`absolute -inset-1 ${dims.radius} blur-md transition-opacity duration-300 pointer-events-none`}
          style={{
            background: `radial-gradient(circle at 50% 50%, ${glowColor}, transparent 72%)`,
            opacity: isLit ? 0.95 : 0.35,
          }}
        />
      )}

      {/* 3D Tilting Multi-Layered Frosted Glass Badge */}
      <div
        className={`relative w-full h-full ${dims.radius} flex items-center justify-center backdrop-blur-xl transition-transform duration-150 ease-out overflow-hidden`}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${
            tilt.hovered ? 1.07 : active ? 1.03 : 1
          })`,
          transformStyle: 'preserve-3d',
          background: isLit
            ? `linear-gradient(145deg, rgba(255,255,255,0.22) 0%, ${accentColor}26 48%, rgba(15,23,42,0.65) 100%)`
            : 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 50%, rgba(15,23,42,0.58) 100%)',
          border: `1px solid ${isLit ? `${accentColor}88` : 'rgba(255, 255, 255, 0.2)'}`,
          boxShadow: isLit
            ? `0 10px 24px -4px ${glowColor}, inset 0 1px 1px rgba(255,255,255,0.5), inset 0 -3px 6px rgba(0,0,0,0.45)`
            : '0 8px 18px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.32), inset 0 -2px 5px rgba(0,0,0,0.4)',
        }}
      >
        {/* Top-left specular highlight layer */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.06) 38%, transparent 70%)`,
          }}
        />

        {/* Crisp inner rim highlight */}
        <div
          aria-hidden="true"
          className={`absolute inset-[1px] ${dims.radius} pointer-events-none border border-white/10`}
        />

        {/* Icon foreground */}
        <div
          className="relative z-10 flex items-center justify-center"
          style={{
            transform: 'translateZ(10px)',
            filter: `drop-shadow(0 0 8px ${glowColor})`,
            color: isLit ? '#ffffff' : accentColor,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export interface GlassSectorIconProps {
  sector: SectorId | 'all';
  size?: IconSize;
  active?: boolean;
  showGlow?: boolean;
  className?: string;
}

export function GlassSectorIcon({
  sector,
  size = 'md',
  active = false,
  showGlow = true,
  className = '',
}: GlassSectorIconProps) {
  const meta = getSectorMeta(sector);
  const IconComponent = meta.Icon;
  const iconSize = SIZE_MAP[size].icon;

  return (
    <GlassBadgeShell
      accentColor={meta.accentColor}
      glowColor={meta.glowColor}
      size={size}
      active={active}
      showGlow={showGlow}
      className={className}
    >
      <IconComponent size={iconSize} strokeWidth={2.1} />
    </GlassBadgeShell>
  );
}

export interface GlassMetricIconProps {
  icon: LucideIcon;
  accentColor?: string;
  glowColor?: string;
  size?: IconSize;
  active?: boolean;
  className?: string;
}

export function GlassMetricIcon({
  icon: IconComponent,
  accentColor = '#38bdf8',
  glowColor = 'rgba(56, 189, 248, 0.42)',
  size = 'md',
  active = false,
  className = '',
}: GlassMetricIconProps) {
  const iconSize = SIZE_MAP[size].icon;

  return (
    <GlassBadgeShell
      accentColor={accentColor}
      glowColor={glowColor}
      size={size}
      active={active}
      className={className}
    >
      <IconComponent size={iconSize} strokeWidth={2.1} />
    </GlassBadgeShell>
  );
}
