// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Road Construction Daily Reports & Operations Diary Hub

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CloudSun,
  Truck,
  Users,
  Layers,
  Download,
  Route,
  Plus,
  Info,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Badge,
} from '@/shared/ui';
import { TARGET_ROAD_PROJECT } from './types';
import { RoadPageHeader, RoadKpiCard } from './RoadShell';
import { exportDailyReportExcel, type DailyOperationEntry } from './excelExport';
import './i18n';

const REFERENCE_DATE = TARGET_ROAD_PROJECT.referenceReportDate; // 2026-11-27

const REFERENCE_OPERATIONS: DailyOperationEntry[] = [
  {
    station: 'PK112+50 – PK115+90 (Left Lane)',
    operation: 'Asphalt Concrete Wearing Course Type B (5 cm)',
    output: '340 linear meters laid · 142.7 tonnes asphalt concrete placed',
    fleet: 'Vögele 2100-3i Paver, 2x Hamm HD+120i Rollers, Secmair Distributor',
    status: 'Completed & Inspected',
  },
  {
    station: 'PK198+00 – PK205+00',
    operation: 'Subgrade Leveling & Embankment Finishing',
    output: '700 linear meters profiled to design elevation ±10 mm',
    fleet: 'CAT 14M3 Grader, Bomag BW 213 Compactor, 2x Water Tankers',
    status: 'In Progress',
  },
  {
    station: 'PK245+00 – PK248+50',
    operation: 'Drainage Ditch Excavation & Slope Trimming',
    output: '350 m side ditches excavated, 420 m³ soil removed to disposal',
    fleet: 'Kobelco SK350LC-10 Excavator, 4x MAN Dump Trucks',
    status: 'Completed',
  },
];

const REFERENCE_MATERIALS = [
  { name: 'Hot Dense Asphalt Concrete Type B', unit: 'tn', received: 142.7, used: 114.2, remaining: 28.5, source: 'Kungrad Central Plant km 655' },
  { name: 'Crushed Stone-Sand Mixture ЩПС 0-40', unit: 'm³', received: 980.0, used: 910.0, remaining: 70.0, source: 'Sultan-Uvays Quarry km 740' },
  { name: 'Road Bitumen Emulsion (Tack Coat)', unit: 'tn', received: 4.5, used: 3.8, remaining: 0.7, source: 'Fergana Refinery Base' },
];

export function DailyReportsPage() {
  const { t } = useTranslation();
  const [reportDate, setReportDate] = useState<string>(REFERENCE_DATE);
  const [operationsByDate, setOperationsByDate] = useState<Record<string, DailyOperationEntry[]>>({
    [REFERENCE_DATE]: REFERENCE_OPERATIONS,
  });
  const [weatherNote, setWeatherNote] = useState<string>('Dry, Clear skies, +12°C (Min +4°C / Max +14°C), Wind NW 4 m/s');
  const [showAddOp, setShowAddOp] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Add Operation form state
  const [station, setStation] = useState('');
  const [operation, setOperation] = useState('');
  const [output, setOutput] = useState('');
  const [fleet, setFleet] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const isReferenceDate = reportDate === REFERENCE_DATE;
  const currentOperations = useMemo(
    () => operationsByDate[reportDate] ?? [],
    [operationsByDate, reportDate],
  );
  const currentMaterials = isReferenceDate ? REFERENCE_MATERIALS : [];

  const handleAddOperation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!station.trim() || !operation.trim() || !output.trim()) {
      setFormError('Station (PK), Operation description, and Output are required.');
      return;
    }
    const entry: DailyOperationEntry = {
      station: station.trim(),
      operation: operation.trim(),
      output: output.trim(),
      fleet: fleet.trim() || 'Assigned site crew & machinery',
      status: 'In Progress',
    };
    setOperationsByDate((prev) => ({
      ...prev,
      [reportDate]: [entry, ...(prev[reportDate] ?? [])],
    }));
    setStation('');
    setOperation('');
    setOutput('');
    setFleet('');
    setFormError(null);
    setShowAddOp(false);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportDailyReportExcel(reportDate, weatherNote, currentOperations, currentMaterials);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">
      <RoadPageHeader
        title={t('road.daily_reports_title')}
        subtitle={`Reference Report Date: ${REFERENCE_DATE} (Contract Day 772 of ${TARGET_ROAD_PROJECT.contractDurationDays}) — Select any date to log or inspect site operations`}
        actions={
          <>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              aria-label="Report date"
              className="oe-input text-xs font-medium py-1.5"
            />
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => setShowAddOp((v) => !v)}
            >
              Add Operation
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Download size={14} />}
              disabled={exporting}
              onClick={() => void handleExport()}
            >
              {exporting ? 'Exporting...' : 'Export Daily Report (Excel)'}
            </Button>
          </>
        }
      />

      {!isReferenceDate && (
        <div className="rounded-xl border border-oe-blue/30 bg-oe-blue-subtle/50 px-4 py-2.5 text-xs text-content-secondary flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Info size={15} className="text-oe-blue shrink-0" />
            <span>
              Viewing custom date <strong>{reportDate}</strong>. Baseline reference dataset is stored under{' '}
              <strong>{REFERENCE_DATE}</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReportDate(REFERENCE_DATE)}
            className="text-oe-blue font-semibold hover:underline shrink-0"
          >
            Jump to {REFERENCE_DATE}
          </button>
        </div>
      )}

      {/* ── Daily Summary Highlights ───────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <RoadKpiCard
          label={t('road.weather_summary')}
          value={isReferenceDate ? '+12°C' : 'Not logged'}
          sublabel={isReferenceDate ? weatherNote : 'Click Add Operation to record conditions'}
          icon={<CloudSun size={18} className="text-amber-500" />}
          unavailable={!isReferenceDate}
        />
        <RoadKpiCard
          label="Workforce on Site"
          value={isReferenceDate ? '134' : '—'}
          sublabel={isReferenceDate ? '91.2% of 147 timesheet · 4 Eng, 18 Op, 36 Drv, 76 Wkr' : 'No roster submitted for this date'}
          icon={<Users size={18} className="text-oe-blue" />}
          unavailable={!isReferenceDate}
        />
        <RoadKpiCard
          label="Machinery Mobilized"
          value={isReferenceDate ? '58' : '—'}
          sublabel={isReferenceDate ? '2 Pavers · 8 Rollers · 4 Graders · 28 Tippers' : 'No utilisation log for this date'}
          icon={<Truck size={18} className="text-semantic-success" />}
          unavailable={!isReferenceDate}
        />
        <RoadKpiCard
          label="Asphalt Placed"
          value={isReferenceDate ? '142.7 t' : '0 t'}
          sublabel={isReferenceDate ? 'Wearing course 5cm · PK112+50–PK115+90' : 'No asphalt deliveries logged'}
          icon={<Layers size={18} className="text-orange-500" />}
          unavailable={!isReferenceDate}
        />
      </div>

      {/* ── Add Operation Form ─────────────────────────────────────── */}
      {showAddOp && (
        <Card>
          <CardHeader title={`Log Site Operation for ${reportDate}`} />
          <CardContent>
            <form onSubmit={handleAddOperation} className="space-y-3">
              {formError && (
                <div className="rounded-lg border border-semantic-danger/30 bg-semantic-danger/10 px-3 py-2 text-xs text-semantic-danger">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={station}
                  onChange={(e) => setStation(e.target.value)}
                  placeholder="Chainage / Station (e.g. PK116+00 – PK118+50)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={operation}
                  onChange={(e) => setOperation(e.target.value)}
                  placeholder="Operation (e.g. Binder Course Laying)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={output}
                  onChange={(e) => setOutput(e.target.value)}
                  placeholder="Output (e.g. 250 m · 108 tonnes)"
                  className="oe-input text-xs"
                />
                <input
                  type="text"
                  value={fleet}
                  onChange={(e) => setFleet(e.target.value)}
                  placeholder="Assigned Machinery"
                  className="oe-input text-xs"
                />
              </div>
              <div className="text-xs">
                <label className="block text-2xs text-content-tertiary mb-1">Weather Note</label>
                <input
                  type="text"
                  value={weatherNote}
                  onChange={(e) => setWeatherNote(e.target.value)}
                  className="oe-input text-xs w-full"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setShowAddOp(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Entry
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ── Daily Work Progress by Station (PK) ────────────────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Route size={18} className="text-oe-blue" />
              <span>Operations Executed on {reportDate} by Chainage (PK)</span>
            </div>
          }
        />
        <CardContent>
          {currentOperations.length === 0 ? (
            <div className="py-8 text-center text-xs text-content-tertiary">
              No site operations recorded for {reportDate}. Use &ldquo;Add Operation&rdquo; above to log work.
            </div>
          ) : (
            <div className="space-y-3">
              {currentOperations.map((work, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-border-light bg-surface-secondary/40 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-oe-blue text-white">
                        {work.station}
                      </span>
                      <span className="text-xs font-bold text-content-primary">{work.operation}</span>
                    </div>
                    <Badge variant={work.status.includes('Completed') ? 'success' : 'info'} size="xs">
                      {work.status}
                    </Badge>
                  </div>
                  <div className="text-2xs text-content-secondary">
                    <strong>Output:</strong> {work.output}
                  </div>
                  <div className="text-3xs text-content-tertiary">
                    <strong>Machinery:</strong> {work.fleet}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Material Reconciliations ───────────────────────────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-orange-500" />
              <span>Material Deliveries & Daily Consumption Log ({reportDate})</span>
            </div>
          }
        />
        <CardContent className="p-0">
          {currentMaterials.length === 0 ? (
            <div className="py-8 text-center text-xs text-content-tertiary">
              No material weighbridge deliveries logged for {reportDate}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border-light bg-surface-secondary text-3xs font-bold text-content-tertiary uppercase tracking-wider">
                    <th className="py-2.5 px-3">Material Description</th>
                    <th className="py-2.5 px-2 text-center">Unit</th>
                    <th className="py-2.5 px-3 text-right">Received (Weighbridge)</th>
                    <th className="py-2.5 px-3 text-right text-oe-blue">Used on Road</th>
                    <th className="py-2.5 px-3 text-right">Remaining Stock</th>
                    <th className="py-2.5 px-3 text-right">Delivery Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light text-content-primary">
                  {currentMaterials.map((m) => (
                    <tr key={m.name}>
                      <td className="py-2.5 px-3 font-semibold">{m.name}</td>
                      <td className="py-2.5 px-2 text-center font-mono">{m.unit}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold">{m.received.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-oe-blue">{m.used.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{m.remaining.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right text-2xs text-content-secondary">{m.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default DailyReportsPage;
