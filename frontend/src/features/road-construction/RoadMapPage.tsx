// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Road Map — Interactive PK Chainage and 4-Layer Progress Viewer

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Truck,
  Layers,
  ClipboardCheck,
  AlertTriangle,
  Search,
  Info,
  Compass,
  X,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Badge,
} from '@/shared/ui';
import {
  TARGET_ROAD_PROJECT,
  ROAD_PK_MARKERS,
  ROAD_EQUIPMENT_SAMPLE,
  SAMPLE_ASPHALT_BATCHES,
} from './mockData';
import { RoadPageHeader } from './RoadShell';
import './i18n';

type MapCategory = 'all' | 'equipment' | 'asphalt' | 'inspections' | 'defects';

const VILLAGE_ROAD_LAYERS = [
  { label: 'Subgrade', pct: 100, color: 'bg-slate-600' },
  { label: 'Base', pct: 92, color: 'bg-amber-500' },
  { label: 'Binder', pct: 0, color: 'bg-oe-blue' },
  { label: 'Wearing Course (DBSD)', pct: 0, color: 'bg-semantic-success' },
];

export function RoadMapPage() {
  const { t } = useTranslation();
  const [searchPK, setSearchPK] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<MapCategory>('all');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string>('pk-114');

  const filteredMarkers = useMemo(() => {
    const q = searchPK.trim().toLowerCase();
    return ROAD_PK_MARKERS.filter((m) => {
      const matchesQuery =
        q === '' ||
        m.projectPK.toLowerCase().includes(q) ||
        m.highwayStation.toLowerCase().includes(q) ||
        m.segmentName.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (selectedCategory === 'equipment') return m.activeEquipmentCount > 0;
      if (selectedCategory === 'inspections') return m.inspectionsPending > 0;
      if (selectedCategory === 'defects') return m.activeDefectsCount > 0;
      if (selectedCategory === 'asphalt') return m.binderProgressPct > 0 || m.wearingProgressPct > 0;
      return true;
    });
  }, [searchPK, selectedCategory]);

  const selectedMarker = useMemo(() => {
    const found = filteredMarkers.find((m) => m.id === selectedMarkerId);
    return found ?? filteredMarkers[0] ?? null;
  }, [filteredMarkers, selectedMarkerId]);

  const segmentEquipment = useMemo(() => {
    if (!selectedMarker) return [];
    const prefix = selectedMarker.projectPK.slice(0, 5);
    return ROAD_EQUIPMENT_SAMPLE.filter((eq) => eq.currentPK.startsWith(prefix));
  }, [selectedMarker]);

  const segmentBatches = useMemo(() => {
    if (!selectedMarker) return [];
    const prefix = selectedMarker.projectPK.slice(0, 5);
    return SAMPLE_ASPHALT_BATCHES.filter(
      (b) => b.startPK.startsWith(prefix) || b.endPK.startsWith(prefix),
    );
  }, [selectedMarker]);

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">
      <RoadPageHeader
        title={t('road.map_title')}
        subtitle="Main Alignment 25 km (PK0+00 – PK250+00) · Village Road 4 km (VR0+00 – VR40+00)"
        actions={
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary" />
            <input
              type="text"
              value={searchPK}
              onChange={(e) => setSearchPK(e.target.value)}
              placeholder={t('road.map_search_pk')}
              aria-label="Search PK chainage"
              className="oe-input pl-8 pr-7 py-1.5 text-xs w-full"
            />
            {searchPK && (
              <button
                type="button"
                onClick={() => setSearchPK('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-content-tertiary hover:text-content-primary"
              >
                <X size={13} />
              </button>
            )}
          </div>
        }
      />

      {/* ── Approximate Positioning Disclaimer Banner ──────────────── */}
      <div className="rounded-xl border border-oe-blue/30 bg-oe-blue-subtle/50 p-3.5 sm:px-4 text-xs text-content-secondary flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info size={16} className="text-oe-blue shrink-0" />
          <span>
            {t('road.map_approx_note')} Preserves original engineer chainage stationing (PK0+00 through PK250+00) and highway km {TARGET_ROAD_PROJECT.startKm}–{TARGET_ROAD_PROJECT.endKm}.
          </span>
        </div>
        <Badge variant="neutral" size="xs">Dual Coordinate Engine</Badge>
      </div>

      {/* ── Layer Filter Buttons ────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'All Features' },
            { id: 'equipment', label: t('road.map_layer_fleet') },
            { id: 'asphalt', label: t('road.map_layer_paving') },
            { id: 'inspections', label: t('road.map_layer_inspections') },
            { id: 'defects', label: t('road.map_layer_defects') },
          ] as const
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedCategory === cat.id
                ? 'bg-oe-blue text-white shadow-xs'
                : 'bg-surface-primary border border-border-light text-content-secondary hover:bg-surface-secondary'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* ── Section 1: Main Road (25 km) 4-Layer Chainage Grid ──────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-oe-blue" />
              <span>Section 1: Main 4-Lane Highway Corridor (km 673 – km 698 · 25.0 km)</span>
            </div>
          }
          action={
            <span className="text-2xs text-content-tertiary">
              Showing {filteredMarkers.length} of {ROAD_PK_MARKERS.length} key segments
            </span>
          }
        />
        <CardContent>
          {filteredMarkers.length === 0 ? (
            <div className="py-8 text-center text-xs text-content-tertiary space-y-2">
              <p>No road segments match your filter ({searchPK || selectedCategory}).</p>
              <button
                type="button"
                onClick={() => {
                  setSearchPK('');
                  setSelectedCategory('all');
                }}
                className="text-oe-blue font-semibold hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMarkers.map((marker) => {
                const isSelected = selectedMarker?.id === marker.id;
                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => setSelectedMarkerId(marker.id)}
                    className={`text-left cursor-pointer rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? 'border-oe-blue bg-oe-blue/5 shadow-sm ring-1 ring-oe-blue'
                        : 'border-border-light bg-surface-primary hover:border-border-medium'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-oe-blue">
                        {marker.projectPK}
                      </span>
                      <span className="text-3xs font-semibold text-content-tertiary">
                        {marker.highwayStation}
                      </span>
                    </div>

                    <div className="mt-1.5 text-xs font-semibold text-content-primary line-clamp-1">
                      {marker.segmentName}
                    </div>

                    {/* 4-Layer Progress */}
                    <div className="mt-3 space-y-1.5">
                      {[
                        { name: 'Subgrade', pct: marker.subgradeProgressPct, bar: 'bg-slate-600' },
                        { name: 'Base', pct: marker.baseProgressPct, bar: 'bg-amber-500' },
                        { name: 'Binder', pct: marker.binderProgressPct, bar: 'bg-oe-blue' },
                        { name: 'Wearing', pct: marker.wearingProgressPct, bar: 'bg-semantic-success' },
                      ].map((layer) => (
                        <div key={layer.name} className="grid grid-cols-[56px_1fr_32px] items-center gap-2 text-3xs">
                          <span className="text-content-tertiary">{layer.name}</span>
                          <div className="h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
                            <div className={`h-full ${layer.bar} rounded-full`} style={{ width: `${layer.pct}%` }} />
                          </div>
                          <span className="text-right font-bold tabular-nums text-content-primary">{layer.pct}%</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-t border-border-light flex items-center justify-between text-3xs text-content-secondary">
                      <span className="flex items-center gap-1">
                        <Truck size={11} className="text-oe-blue" />
                        {marker.activeEquipmentCount} machines
                      </span>
                      <span className="flex items-center gap-1">
                        <ClipboardCheck size={11} className="text-semantic-success" />
                        {marker.inspectionsPending} insp.
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertTriangle size={11} className="text-semantic-warning" />
                        {marker.activeDefectsCount} defects
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Section 2: Village Road Branch Corridor (4 km) ───────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-semantic-success" />
              <span>Section 2: Village Access Road Connection (VR0+00 – VR40+00 · 4.0 km)</span>
            </div>
          }
          action={<Badge variant="success" size="xs">Tie-in at PK200+00</Badge>}
        />
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {VILLAGE_ROAD_LAYERS.map((layer) => (
              <div key={layer.label} className="rounded-xl border border-border-light bg-surface-secondary/30 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-content-primary">{layer.label}</span>
                  <span className="font-bold tabular-nums">{layer.pct}%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-tertiary rounded-full overflow-hidden">
                  <div className={`h-full ${layer.color} rounded-full`} style={{ width: `${layer.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Selected Segment Inspector (Filtered by Active Category) ── */}
      {selectedMarker && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(selectedCategory === 'all' || selectedCategory === 'equipment') && (
            <Card>
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-oe-blue" />
                    <span>Machinery at {selectedMarker.projectPK}</span>
                  </div>
                }
              />
              <CardContent>
                {segmentEquipment.length > 0 ? (
                  <div className="space-y-2.5">
                    {segmentEquipment.map((eq) => (
                      <div
                        key={eq.id}
                        className="p-3 rounded-lg border border-border-light bg-surface-secondary/40 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-bold text-content-primary">{eq.name}</div>
                          <div className="text-2xs text-content-tertiary">
                            Operator: <strong className="text-content-secondary">{eq.operatorName}</strong> · {eq.plateNumber}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-oe-blue tabular-nums">{eq.workingHoursToday} hrs</span>
                          <span className="block text-3xs text-content-tertiary">{eq.fuelConsumedLiters}L fuel</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-content-tertiary">
                    No sample machinery stationed at {selectedMarker.projectPK}.
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(selectedCategory === 'all' || selectedCategory === 'asphalt') && (
            <Card>
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <Layers size={17} className="text-orange-500" />
                    <span>Asphalt Workfronts at {selectedMarker.projectPK}</span>
                  </div>
                }
              />
              <CardContent>
                {segmentBatches.length > 0 ? (
                  <div className="space-y-2.5">
                    {segmentBatches.map((batch) => (
                      <div
                        key={batch.id}
                        className="p-3 rounded-lg border border-border-light bg-surface-secondary/40 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-content-primary">
                            {batch.batchNumber} · {batch.mixTypeName}
                          </div>
                          <div className="text-2xs text-content-tertiary">
                            {batch.startPK}–{batch.endPK} ({batch.lane} lane) · Placement {batch.placementTempC}°C
                          </div>
                        </div>
                        <Badge variant={batch.status === 'placed' ? 'success' : 'info'} size="xs">
                          {batch.quantityTonnes} t · {batch.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-content-tertiary">
                    No asphalt batches logged at {selectedMarker.projectPK} on reference date.
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(selectedCategory === 'all' || selectedCategory === 'inspections' || selectedCategory === 'defects') && (
            <Card className={selectedCategory === 'all' ? 'lg:col-span-2' : ''}>
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <ClipboardCheck size={17} className="text-semantic-success" />
                    <span>Quality Tests & Field Observations at {selectedMarker.projectPK}</span>
                  </div>
                }
              />
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(selectedCategory === 'all' || selectedCategory === 'inspections') && (
                    <div className="p-3 rounded-lg border border-semantic-success/30 bg-semantic-success/5 flex items-start justify-between">
                      <div>
                        <div className="text-xs font-bold text-semantic-success">Core Drilling & Density Test</div>
                        <div className="text-2xs text-content-secondary mt-0.5">
                          Compaction degree: 99.2% (Req: ≥98%). Wearing course thickness: 5.2 cm.
                        </div>
                      </div>
                      <Badge variant="success" size="xs">Passed</Badge>
                    </div>
                  )}
                  {(selectedCategory === 'all' || selectedCategory === 'defects') && (
                    <div className="p-3 rounded-lg border border-semantic-warning/30 bg-semantic-warning/5 flex items-start justify-between">
                      <div>
                        <div className="text-xs font-bold text-semantic-warning">
                          Active Defects: {selectedMarker.activeDefectsCount} · Pending Inspections: {selectedMarker.inspectionsPending}
                        </div>
                        <div className="text-2xs text-content-secondary mt-0.5">
                          Longitudinal joint cold-lap requires bitumen tack emulsion coating before second pass.
                        </div>
                      </div>
                      <Badge variant="warning" size="xs">Pending Review</Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default RoadMapPage;
