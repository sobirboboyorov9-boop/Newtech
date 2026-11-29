// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Shared enterprise UI primitives for the Road Construction ERP

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { TARGET_ROAD_PROJECT } from './types';

interface RoadPageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  badgeText?: string;
}

export function RoadPageHeader({
  title,
  subtitle,
  actions,
  badgeText = TARGET_ROAD_PROJECT.code,
}: RoadPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-light">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 rounded text-2xs font-bold tracking-wide bg-oe-blue/10 text-oe-blue border border-oe-blue/20 font-mono">
            {badgeText}
          </span>
          <span className="text-xs font-medium text-content-secondary">
            {TARGET_ROAD_PROJECT.route} · km {TARGET_ROAD_PROJECT.startKm}–{TARGET_ROAD_PROJECT.endKm}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-content-primary mt-1.5">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-content-tertiary mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}

interface RoadKpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'default' | 'info' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
  unavailable?: boolean;
}

const TONE_RING: Record<NonNullable<RoadKpiCardProps['tone']>, string> = {
  default: 'border-border-light',
  info: 'border-oe-blue/25',
  success: 'border-semantic-success/25',
  warning: 'border-semantic-warning/30',
  danger: 'border-semantic-danger/30',
};

export function RoadKpiCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
  onClick,
  unavailable = false,
}: RoadKpiCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-xl border ${TONE_RING[tone]} bg-surface-primary p-4 shadow-2xs transition-colors ${
        onClick ? 'hover:bg-surface-secondary/40 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xs font-semibold uppercase tracking-wider text-content-tertiary truncate">
          {label}
        </span>
        <span className="shrink-0">{icon}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span
          className={`text-2xl font-bold tabular-nums ${
            unavailable ? 'text-content-tertiary text-lg' : 'text-content-primary'
          }`}
        >
          {value}
        </span>
      </div>
      {sublabel && (
        <p className="text-2xs text-content-tertiary mt-1 truncate">{sublabel}</p>
      )}
    </Tag>
  );
}

interface ApiStatusNoticeProps {
  isError: boolean;
  onRetry?: () => void;
  message?: string;
}

export function ApiStatusNotice({ isError, onRetry, message }: ApiStatusNoticeProps) {
  if (!isError) return null;
  return (
    <div
      role="status"
      className="rounded-xl border border-semantic-warning/40 bg-semantic-warning/10 px-4 py-2.5 text-xs text-content-secondary flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2">
        <AlertCircle size={15} className="text-semantic-warning shrink-0" />
        <span>
          {message ??
            'Backend API returned no live data or is unreachable for some modules. Unavailable metrics are marked explicitly instead of inventing live figures.'}
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 rounded-md border border-border-light bg-surface-primary px-2.5 py-1 text-2xs font-semibold text-content-primary hover:bg-surface-secondary shrink-0"
        >
          <RefreshCw size={12} />
          Retry
        </button>
      )}
    </div>
  );
}
