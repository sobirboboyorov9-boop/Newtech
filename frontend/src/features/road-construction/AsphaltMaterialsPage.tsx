// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Asphalt & Materials Logistics Management Ledger

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Scale,
  Download,
  Plus,
  Table2,
  Thermometer,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Badge,
} from '@/shared/ui';
import {
  SAMPLE_ASPHALT_BATCHES,
  MATERIAL_LIFECYCLE_LEDGER,
} from './mockData';
import type { AsphaltBatchDelivery } from './types';
import { RoadPageHeader, RoadKpiCard } from './RoadShell';
import { exportMaterialsLedgerExcel } from './excelExport';
import './i18n';

const NEXT_STATUS: Partial<Record<AsphaltBatchDelivery['status'], AsphaltBatchDelivery['status']>> = {
  dispatched: 'received',
  received: 'accepted',
  accepted: 'placed',
};

export function AsphaltMaterialsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [batches, setBatches] = useState<AsphaltBatchDelivery[]>(SAMPLE_ASPHALT_BATCHES);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Add Batch Form State
  const [batchNumber, setBatchNumber] = useState('');
  const [truckPlate, setTruckPlate] = useState('');
  const [driverName, setDriverName] = useState('');
  const [quantityTonnes, setQuantityTonnes] = useState('22.5');
  const [departureTempC, setDepartureTempC] = useState('160');
  const [placementTempC, setPlacementTempC] = useState('142');
  const [startPK, setStartPK] = useState('PK115+90');
  const [endPK, setEndPK] = useState('PK116+80');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredBatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return batches.filter((b) => {
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchSearch =
        q === '' ||
        b.batchNumber.toLowerCase().includes(q) ||
        b.truckPlate.toLowerCase().includes(q) ||
        b.startPK.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [batches, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    const placedTonnes = batches
      .filter((b) => b.status === 'placed')
      .reduce((s, b) => s + b.quantityTonnes, 0);
    const pendingCount = batches.filter(
      (b) => b.status === 'dispatched' || b.status === 'received' || b.status === 'accepted',
    ).length;
    const thermalWarnings = batches.filter((b) => b.placementTempC > 0 && b.placementTempC < 120).length;
    return { placedTonnes, pendingCount, thermalWarnings };
  }, [batches]);

  const handleAdvanceStatus = (id: string) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const next = NEXT_STATUS[b.status];
        return next ? { ...b, status: next } : b;
      }),
    );
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantityTonnes);
    const depT = Number(departureTempC);
    const plcT = Number(placementTempC);

    if (!batchNumber.trim() || !truckPlate.trim() || !startPK.trim()) {
      setFormError('Batch No, Truck Plate, and Start PK are required.');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0 || qty > 60) {
      setFormError('Quantity must be between 0.1 and 60 tonnes.');
      return;
    }
    if (!Number.isFinite(depT) || depT < 100 || !Number.isFinite(plcT) || plcT < 80) {
      setFormError('Enter valid asphalt temperatures (°C).');
      return;
    }

    const newBatch: AsphaltBatchDelivery = {
      id: `b-${Date.now()}`,
      batchNumber: batchNumber.trim(),
      mixType: 'asphalt_dense_type_b',
      mixTypeName: 'Dense Hot Asphalt Mix Type B',
      plantSource: 'Kungrad Central Plant km 655',
      truckPlate: truckPlate.trim().toUpperCase(),
      driverName: driverName.trim() || 'Assigned Driver',
      quantityTonnes: qty,
      dispatchTime: new Date().toTimeString().slice(0, 5),
      siteArrivalTime: '—',
      pavingStartTime: '—',
      pavingFinishTime: '—',
      departureTempC: depT,
      arrivalTempC: depT - 6,
      placementTempC: plcT,
      compactionFinishTempC: 0,
      startPK: startPK.trim().toUpperCase(),
      endPK: endPK.trim().toUpperCase() || startPK.trim().toUpperCase(),
      lane: 'left',
      layer: 'wearing_course',
      status: plcT < 120 ? 'rejected' : 'dispatched',
      rejectionReason: plcT < 120 ? 'Placement temperature below 120°C minimum' : undefined,
    };

    setBatches((prev) => [newBatch, ...prev]);
    setFormError(null);
    setBatchNumber('');
    setTruckPlate('');
    setDriverName('');
    setShowAddForm(false);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportMaterialsLedgerExcel(MATERIAL_LIFECYCLE_LEDGER, batches);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">
      <RoadPageHeader
        title={t('road.materials_title')}
        subtitle="5-Stage Material Lifecycle · Thermal Quality Control · Expected BOQ Inventory: 77 Items"
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Table2 size={14} />}
              onClick={() => navigate('/boq')}
            >
              BOQ (77 Items)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setShowAddForm((v) => !v)}
            >
              Log Asphalt Batch
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Download size={14} />}
              disabled={exporting}
              onClick={() => void handleExport()}
            >
              {exporting ? 'Exporting...' : 'Export Ledger (Excel)'}
            </Button>
          </>
        }
      />

      {/* ── Summary KPIs ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <RoadKpiCard
          label="Asphalt Placed (Session)"
          value={`${metrics.placedTonnes.toFixed(1)} t`}
          sublabel="Confirmed placed in pavement layer"
          icon={<Layers size={18} className="text-orange-500" />}
        />
        <RoadKpiCard
          label="In-Transit / Pending Batches"
          value={metrics.pendingCount}
          sublabel="Dispatched, received, or awaiting placement"
          icon={<Thermometer size={18} className="text-oe-blue" />}
          tone="info"
        />
        <RoadKpiCard
          label="Thermal Alerts (<120°C)"
          value={metrics.thermalWarnings}
          sublabel="Batches below minimum compaction threshold"
          icon={<AlertTriangle size={18} className="text-semantic-warning" />}
          tone={metrics.thermalWarnings > 0 ? 'warning' : 'success'}
        />
      </div>

      {/* ── Log Asphalt Batch Form ─────────────────────────────────── */}
      {showAddForm && (
        <Card>
          <CardHeader title="Log New Asphalt Batch Delivery" />
          <CardContent>
            <form onSubmit={handleAddBatch} className="space-y-3">
              {formError && (
                <div className="rounded-lg border border-semantic-danger/30 bg-semantic-danger/10 px-3 py-2 text-xs text-semantic-danger">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <input
                  type="text"
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  placeholder="Batch No (e.g. ABZ-2026-1128)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={truckPlate}
                  onChange={(e) => setTruckPlate(e.target.value)}
                  placeholder="Truck Plate (e.g. 95 Z 412 AA)"
                  className="oe-input text-xs"
                />
                <input
                  type="number"
                  step="0.1"
                  value={quantityTonnes}
                  onChange={(e) => setQuantityTonnes(e.target.value)}
                  placeholder="Quantity (tonnes)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Driver Name"
                  className="oe-input text-xs"
                />
                <input
                  type="number"
                  value={departureTempC}
                  onChange={(e) => setDepartureTempC(e.target.value)}
                  placeholder="Plant Temp (°C)"
                  className="oe-input text-xs"
                />
                <input
                  type="number"
                  value={placementTempC}
                  onChange={(e) => setPlacementTempC(e.target.value)}
                  placeholder="Placement Temp (°C, min 120)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={startPK}
                  onChange={(e) => setStartPK(e.target.value)}
                  placeholder="Start PK (e.g. PK115+90)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={endPK}
                  onChange={(e) => setEndPK(e.target.value)}
                  placeholder="End PK (e.g. PK116+80)"
                  className="oe-input text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Batch
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ── 5-STAGE MATERIAL LIFECYCLE LEDGER ──────────────────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Scale size={18} className="text-oe-blue" />
              <span>5-Stage Material Lifecycle & Stock Reconciliations</span>
            </div>
          }
        />
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-light bg-surface-secondary text-3xs font-bold text-content-tertiary uppercase tracking-wider">
                  <th className="py-2.5 px-3">Material & Code</th>
                  <th className="py-2.5 px-2 text-center">Unit</th>
                  <th className="py-2.5 px-3 text-right">1. {t('road.stage_dispatched')}</th>
                  <th className="py-2.5 px-3 text-right">2. {t('road.stage_received')}</th>
                  <th className="py-2.5 px-3 text-right">3. {t('road.stage_accepted')}</th>
                  <th className="py-2.5 px-3 text-right text-oe-blue">4. {t('road.stage_used')}</th>
                  <th className="py-2.5 px-3 text-right">5. {t('road.stage_remaining')}</th>
                  <th className="py-2.5 px-3 text-right">Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light text-content-primary">
                {MATERIAL_LIFECYCLE_LEDGER.map((mat) => (
                  <tr key={mat.materialCode} className="hover:bg-surface-secondary/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-content-primary">{mat.materialName}</div>
                      <div className="font-mono text-3xs text-content-tertiary">{mat.materialCode}</div>
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono text-content-secondary">{mat.unit}</td>
                    <td className="py-2.5 px-3 text-right font-medium tabular-nums">{mat.dispatched.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-medium tabular-nums">{mat.received.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-medium tabular-nums text-semantic-success">{mat.accepted.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold tabular-nums text-oe-blue">{mat.usedInConstruction.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-content-secondary">{mat.remainingStock.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">
                      <Badge variant={mat.complianceRatePct === 100 ? 'success' : 'warning'} size="xs">
                        {mat.complianceRatePct}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ── ASPHALT BATCH DELIVERY & TEMPERATURE QUALITY LEDGER ────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-orange-500" />
              <span>{t('road.asphalt_deliveries')} · Thermal Quality Log</span>
            </div>
          }
          action={
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search batch, plate, PK..."
                className="oe-input text-2xs py-1 w-44"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="oe-select text-2xs py-1"
              >
                <option value="all">All Delivery States</option>
                <option value="dispatched">Dispatched</option>
                <option value="received">Received</option>
                <option value="accepted">Accepted</option>
                <option value="placed">Placed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          }
        />
        <CardContent className="p-0">
          {filteredBatches.length === 0 ? (
            <div className="py-8 text-center text-xs text-content-tertiary">
              No asphalt batches match the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border-light bg-surface-secondary text-3xs font-bold text-content-tertiary uppercase tracking-wider">
                    <th className="py-2.5 px-3">{t('road.batch_no')}</th>
                    <th className="py-2.5 px-3">Mix & Source Plant</th>
                    <th className="py-2.5 px-3">{t('road.truck_plate')}</th>
                    <th className="py-2.5 px-2 text-right">Qty (tn)</th>
                    <th className="py-2.5 px-2 text-center">Times</th>
                    <th className="py-2.5 px-2 text-center">{t('road.temp_dispatch')}</th>
                    <th className="py-2.5 px-2 text-center text-orange-600">{t('road.temp_placement')}</th>
                    <th className="py-2.5 px-2 text-center">{t('road.temp_finish')}</th>
                    <th className="py-2.5 px-3">{t('road.station_placed')}</th>
                    <th className="py-2.5 px-3 text-right">Status & Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light text-content-primary">
                  {filteredBatches.map((batch) => {
                    const nextStatus = NEXT_STATUS[batch.status];
                    return (
                      <tr key={batch.id} className="hover:bg-surface-secondary/40 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-oe-blue font-mono">{batch.batchNumber}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-content-primary truncate max-w-[190px]">{batch.mixTypeName}</div>
                          <div className="text-3xs text-content-tertiary">{batch.plantSource}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-content-primary">{batch.truckPlate}</div>
                          <div className="text-3xs text-content-tertiary">{batch.driverName}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold tabular-nums">{batch.quantityTonnes}</td>
                        <td className="py-2.5 px-2 text-center text-2xs text-content-secondary tabular-nums">
                          {batch.dispatchTime} → {batch.siteArrivalTime}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums text-content-secondary">{batch.departureTempC}°C</td>
                        <td
                          className={`py-2.5 px-2 text-center font-mono font-bold tabular-nums ${
                            batch.placementTempC > 0 && batch.placementTempC < 120
                              ? 'text-semantic-danger'
                              : 'text-orange-600'
                          }`}
                        >
                          {batch.placementTempC > 0 ? `${batch.placementTempC}°C` : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums text-content-secondary">
                          {batch.compactionFinishTempC > 0 ? `${batch.compactionFinishTempC}°C` : '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-2xs text-content-secondary">
                          {batch.startPK} – {batch.endPK} ({batch.lane})
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Badge
                              variant={
                                batch.status === 'placed'
                                  ? 'success'
                                  : batch.status === 'rejected'
                                    ? 'danger'
                                    : batch.status === 'accepted'
                                      ? 'info'
                                      : 'neutral'
                              }
                              size="xs"
                            >
                              {batch.status}
                            </Badge>
                            {nextStatus && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceStatus(batch.id)}
                                title={`Advance to ${nextStatus}`}
                                className="inline-flex items-center gap-0.5 rounded border border-border-light bg-surface-secondary px-1.5 py-0.5 text-3xs font-semibold text-content-primary hover:border-oe-blue hover:text-oe-blue"
                              >
                                <ArrowRight size={10} />
                                {nextStatus}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default AsphaltMaterialsPage;
