// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Unified Road Construction Project Management Dashboard

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/shared/lib/api';
import {
  Truck,
  Users,
  Route,
  Layers,
  ClipboardCheck,
  CircleDot,
  FileSpreadsheet,
  Calendar,
  Clock,
  MapPin,
  AlertTriangle,
  ChevronRight,
  Table2,
  ArrowUpRight,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Badge,
} from '@/shared/ui';
import {
  TARGET_ROAD_PROJECT,
  ROAD_EQUIPMENT_SAMPLE,
  SAMPLE_ASPHALT_BATCHES,
  ROAD_PK_MARKERS,
  SAMPLE_TABEL_EMPLOYEES,
} from './mockData';
import { RoadPageHeader, RoadKpiCard, ApiStatusNotice } from './RoadShell';
import './i18n';

interface PaginatedResponse {
  items?: unknown[];
  total?: number;
}

export function RoadConstructionDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedPK, setSelectedPK] = useState<string>('PK114+20');

  // Contract Day Calculation: 796-day contract duration (Reference date: 27 Nov 2026)
  const contractDaysTotal = TARGET_ROAD_PROJECT.contractDurationDays;
  const contractElapsedDays = 772;
  const contractDaysRemaining = Math.max(0, contractDaysTotal - contractElapsedDays);
  const contractProgressPct = Math.min(100, (contractElapsedDays / contractDaysTotal) * 100);

  // Live backend queries — never invent live statistics when unavailable
  const equipmentQuery = useQuery({
    queryKey: ['equipment-fleet-summary'],
    queryFn: () => apiGet<PaginatedResponse>('/v1/equipment/equipment/?limit=200'),
    retry: false,
    staleTime: 30_000,
  });

  const inspectionsQuery = useQuery({
    queryKey: ['inspections-road-project'],
    queryFn: () => apiGet<PaginatedResponse>(`/v1/inspections/?project_id=${TARGET_ROAD_PROJECT.id}`),
    retry: false,
    staleTime: 30_000,
  });

  const rfiQuery = useQuery({
    queryKey: ['rfi-road-project'],
    queryFn: () => apiGet<PaginatedResponse>(`/v1/rfi/?project_id=${TARGET_ROAD_PROJECT.id}`),
    retry: false,
    staleTime: 30_000,
  });

  const punchlistQuery = useQuery({
    queryKey: ['punchlist-road-project'],
    queryFn: () => apiGet<PaginatedResponse>(`/v1/punchlist/?project_id=${TARGET_ROAD_PROJECT.id}`),
    retry: false,
    staleTime: 30_000,
  });

  const boqQuery = useQuery({
    queryKey: ['boq-road-project'],
    queryFn: () => apiGet<unknown[]>(`/v1/boq/boqs/?project_id=${TARGET_ROAD_PROJECT.id}`),
    retry: false,
    staleTime: 30_000,
  });

  const anyApiError =
    equipmentQuery.isError ||
    inspectionsQuery.isError ||
    rfiQuery.isError ||
    punchlistQuery.isError ||
    boqQuery.isError;

  const refetchAll = () => {
    void equipmentQuery.refetch();
    void inspectionsQuery.refetch();
    void rfiQuery.refetch();
    void punchlistQuery.refetch();
    void boqQuery.refetch();
  };

  // Real counts (no fake fallbacks)
  const equipmentTotal = equipmentQuery.isError
    ? 'Unavailable'
    : equipmentQuery.isLoading
      ? '...'
      : (equipmentQuery.data?.total ?? equipmentQuery.data?.items?.length ?? 0);

  const activeEquipmentCount = useMemo(() => {
    if (equipmentQuery.isError || equipmentQuery.isLoading) return null;
    const items = (equipmentQuery.data?.items ?? []) as Array<{ status?: string; is_active?: boolean }>;
    return items.filter((item) => item.status === 'active' || item.status === 'operating' || item.is_active === true).length;
  }, [equipmentQuery.data, equipmentQuery.isError, equipmentQuery.isLoading]);

  const inspectionsCount = inspectionsQuery.isError
    ? 'Unavailable'
    : inspectionsQuery.isLoading
      ? '...'
      : (inspectionsQuery.data?.total ?? inspectionsQuery.data?.items?.length ?? 0);

  const rfiCount = rfiQuery.isError
    ? 'Unavailable'
    : rfiQuery.isLoading
      ? '...'
      : (rfiQuery.data?.total ?? rfiQuery.data?.items?.length ?? 0);

  const punchlistCount = punchlistQuery.isError
    ? 'Unavailable'
    : punchlistQuery.isLoading
      ? '...'
      : (punchlistQuery.data?.total ?? punchlistQuery.data?.items?.length ?? 0);

  const boqCount = boqQuery.isError
    ? 'Unavailable'
    : boqQuery.isLoading
      ? '...'
      : (boqQuery.data?.length ?? 0);

  // Reference-dataset metrics (explicitly labeled as reference dataset, not live API)
  const asphaltPlacedTonnes = useMemo(
    () =>
      SAMPLE_ASPHALT_BATCHES.filter((b) => b.status === 'placed').reduce(
        (sum, b) => sum + b.quantityTonnes,
        0,
      ),
    [],
  );

  // 4-layer averages across main road segments
  const layerAverages = useMemo(() => {
    const count = ROAD_PK_MARKERS.length || 1;
    return {
      subgrade: Math.round(ROAD_PK_MARKERS.reduce((s, m) => s + m.subgradeProgressPct, 0) / count),
      base: Math.round(ROAD_PK_MARKERS.reduce((s, m) => s + m.baseProgressPct, 0) / count),
      binder: Math.round(ROAD_PK_MARKERS.reduce((s, m) => s + m.binderProgressPct, 0) / count),
      wearing: Math.round(ROAD_PK_MARKERS.reduce((s, m) => s + m.wearingProgressPct, 0) / count),
    };
  }, []);

  const currentMarker = useMemo(
    () => ROAD_PK_MARKERS.find((m) => m.projectPK === selectedPK) ?? ROAD_PK_MARKERS[0],
    [selectedPK],
  );

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">
      <RoadPageHeader
        title={t('road.dashboard_title')}
        subtitle={`${TARGET_ROAD_PROJECT.name} · Reference Date: ${TARGET_ROAD_PROJECT.referenceReportDate} · Target Completion: ${TARGET_ROAD_PROJECT.targetCompletionDate}`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Route size={14} />}
              onClick={() => navigate('/road-map')}
            >
              {t('road.nav_road_map')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<FileSpreadsheet size={14} />}
              onClick={() => navigate('/daily-reports')}
            >
              {t('road.nav_daily_reports')}
            </Button>
          </>
        }
      />

      <ApiStatusNotice isError={anyApiError} onRetry={refetchAll} />

      {/* ── Project Timeline & Dual Stationing Overview ─────────────── */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-content-primary">
                <Calendar size={15} className="text-oe-blue" />
                <span>
                  {t('road.contract_duration')}: {contractDaysTotal} {t('road.days')}
                </span>
                <Badge variant="warning" size="xs">
                  {contractDaysRemaining} {t('road.days_remaining')}
                </Badge>
              </div>
              <p className="text-2xs text-content-tertiary">
                {t('road.dual_stationing')}: {t('road.highway_km')} {TARGET_ROAD_PROJECT.startKm}–
                {TARGET_ROAD_PROJECT.endKm} ⇄ {t('road.project_chainage')} {TARGET_ROAD_PROJECT.startChainagePK}–
                {TARGET_ROAD_PROJECT.endChainagePK}
              </p>
            </div>

            <div className="w-full lg:w-80 space-y-1.5">
              <div className="flex items-center justify-between text-2xs">
                <span className="text-content-secondary font-medium">
                  Elapsed: Day {contractElapsedDays} / {contractDaysTotal}
                </span>
                <span className="font-bold text-oe-blue tabular-nums">
                  {contractProgressPct.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-tertiary overflow-hidden">
                <div
                  className="h-full bg-oe-blue rounded-full transition-all"
                  style={{ width: `${contractProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Primary KPI Grid (Real Backend Data + Explicit States) ──── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <RoadKpiCard
          label={t('road.kpi_workforce_present')}
          value={`${SAMPLE_TABEL_EMPLOYEES.length} / 147`}
          sublabel={t('road.kpi_workforce_subtitle')}
          icon={<Users size={18} className="text-oe-blue" />}
          tone="info"
          onClick={() => navigate('/smart-tabel')}
        />

        <RoadKpiCard
          label={t('road.kpi_equipment_total')}
          value={equipmentTotal}
          sublabel={
            activeEquipmentCount !== null
              ? `${activeEquipmentCount} active · Expected register: 111 machines`
              : 'Live query from /v1/equipment/equipment/'
          }
          icon={<Truck size={18} className="text-semantic-success" />}
          tone={equipmentQuery.isError ? 'warning' : 'success'}
          unavailable={equipmentQuery.isError}
          onClick={() => navigate('/equipment')}
        />

        <RoadKpiCard
          label={t('road.kpi_asphalt_placed')}
          value={`${asphaltPlacedTonnes.toFixed(1)} t`}
          sublabel="Ref. date 27.11.2026 batch log (PK112+50–PK115+90)"
          icon={<Layers size={18} className="text-orange-500" />}
          onClick={() => navigate('/asphalt-materials')}
        />

        <RoadKpiCard
          label={t('road.kpi_pending_inspections')}
          value={
            inspectionsQuery.isError && rfiQuery.isError
              ? 'Unavailable'
              : `${inspectionsCount} / ${rfiCount} RFI`
          }
          sublabel="Target checklist scope: 84 inspection points"
          icon={<ClipboardCheck size={18} className="text-oe-blue" />}
          unavailable={inspectionsQuery.isError && rfiQuery.isError}
          onClick={() => navigate('/inspections')}
        />

        <RoadKpiCard
          label={t('road.kpi_open_issues')}
          value={punchlistCount}
          sublabel="Live query from /v1/punchlist/"
          icon={<CircleDot size={18} className="text-semantic-warning" />}
          tone="warning"
          unavailable={punchlistQuery.isError}
          onClick={() => navigate('/issues')}
        />

        <RoadKpiCard
          label={t('road.kpi_boq_progress')}
          value={boqCount === 'Unavailable' ? 'Unavailable' : `${boqCount} BOQ`}
          sublabel="Expected contract schedule: 77 items"
          icon={<Table2 size={18} className="text-semantic-success" />}
          unavailable={boqQuery.isError}
          onClick={() => navigate('/boq')}
        />
      </div>

      {/* ── Main Road (25 km) vs Village Road (4 km) 4-Layer Progress ─ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title={
              <div className="flex items-center gap-2">
                <Layers size={17} className="text-oe-blue" />
                <span>{t('road.road_layers_progress')} · {t('road.main_road')}</span>
              </div>
            }
            action={
              <button
                type="button"
                onClick={() => navigate('/road-map')}
                className="text-xs font-semibold text-oe-blue hover:underline inline-flex items-center gap-1"
              >
                Open PK Map <ArrowUpRight size={13} />
              </button>
            }
          />
          <CardContent className="space-y-4">
            {[
              { label: '1. Subgrade (Zempolotno)', pct: layerAverages.subgrade, color: 'bg-slate-600' },
              { label: '2. Granular Base (Podstilayushchiy)', pct: layerAverages.base, color: 'bg-amber-500' },
              { label: '3. Asphalt Binder Course', pct: layerAverages.binder, color: 'bg-oe-blue' },
              { label: '4. Wearing Course (SMA / Type B)', pct: layerAverages.wearing, color: 'bg-semantic-success' },
            ].map((layer) => (
              <div key={layer.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-content-primary">{layer.label}</span>
                  <span className="font-bold tabular-nums text-content-primary">{layer.pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-tertiary overflow-hidden">
                  <div
                    className={`h-full rounded-full ${layer.color}`}
                    style={{ width: `${layer.pct}%` }}
                  />
                </div>
              </div>
            ))}

            {/* Village Road Summary */}
            <div className="pt-3 border-t border-border-light flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-semibold text-content-primary">{t('road.village_road')}</span>
                <span className="block text-2xs text-content-tertiary">
                  VR0+00 – VR40+00 · Tie-in at PK200+00 · Subgrade 100%, Base 92%
                </span>
              </div>
              <Badge variant="success" size="sm">92% Base Complete</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Active PK Chainage Quick Inspector */}
        <Card>
          <CardHeader
            title={
              <div className="flex items-center gap-2">
                <MapPin size={17} className="text-oe-blue" />
                <span>PK Corridor Inspector</span>
              </div>
            }
          />
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {ROAD_PK_MARKERS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedPK(m.projectPK)}
                  className={`px-2 py-1 rounded text-2xs font-mono font-semibold border transition-colors ${
                    selectedPK === m.projectPK
                      ? 'bg-oe-blue text-white border-oe-blue'
                      : 'bg-surface-secondary text-content-secondary border-border-light hover:text-content-primary'
                  }`}
                >
                  {m.projectPK}
                </button>
              ))}
            </div>

            {currentMarker && (
              <div className="rounded-lg border border-border-light bg-surface-secondary/40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-content-primary">{currentMarker.segmentName}</span>
                  <span className="font-mono text-2xs text-content-tertiary">{currentMarker.highwayStation}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-2xs">
                  <div>Subgrade: <strong>{currentMarker.subgradeProgressPct}%</strong></div>
                  <div>Base: <strong>{currentMarker.baseProgressPct}%</strong></div>
                  <div>Binder: <strong>{currentMarker.binderProgressPct}%</strong></div>
                  <div>Wearing: <strong>{currentMarker.wearingProgressPct}%</strong></div>
                </div>
                <div className="pt-2 border-t border-border-light flex items-center justify-between text-2xs text-content-secondary">
                  <span>{currentMarker.activeEquipmentCount} machines</span>
                  <span>{currentMarker.inspectionsPending} inspections</span>
                  <span>{currentMarker.activeDefectsCount} defects</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Reference Site Activities & Sample Fleet Preview ────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Clock size={17} className="text-oe-blue" />
              <span>Site Operations Snapshot (Ref. Date {TARGET_ROAD_PROJECT.referenceReportDate})</span>
            </div>
          }
          action={
            <button
              type="button"
              onClick={() => navigate('/daily-reports')}
              className="text-xs font-semibold text-oe-blue hover:underline inline-flex items-center gap-1"
            >
              View Daily Report <ChevronRight size={13} />
            </button>
          }
        />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ROAD_EQUIPMENT_SAMPLE.slice(0, 4).map((eq) => (
              <div
                key={eq.id}
                className="rounded-lg border border-border-light bg-surface-secondary/30 p-3 flex items-center justify-between text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-content-primary truncate">{eq.name}</div>
                  <div className="text-2xs text-content-tertiary truncate">
                    {eq.currentPK} · {eq.operatorName} · {eq.plateNumber}
                  </div>
                </div>
                <Badge variant={eq.status === 'active' ? 'success' : 'warning'} size="xs">
                  {eq.status}
                </Badge>
              </div>
            ))}
          </div>
          {SAMPLE_ASPHALT_BATCHES.length === 0 && (
            <div className="py-6 text-center text-xs text-content-tertiary flex items-center justify-center gap-2">
              <AlertTriangle size={14} /> No recent activities recorded.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default RoadConstructionDashboard;
