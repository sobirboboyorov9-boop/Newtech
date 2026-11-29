// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Smart Tabel — Monthly Workforce and Attendance System

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Download,
  Search,
  Check,
  X,
  FileCheck,
  ShieldAlert,
  Info,
  AlertTriangle,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Badge,
} from '@/shared/ui';
import {
  SAMPLE_TABEL_EMPLOYEES,
  INITIAL_SIGNATORIES,
} from './mockData';
import type { TabelEmployee, AttendanceState, SignatoryStatus } from './types';
import { RoadPageHeader } from './RoadShell';
import { exportSmartTabelExcel } from './excelExport';
import './i18n';

const ATTENDANCE_CYCLE: AttendanceState[] = [8, '0', '', 'П', 'А', 'У'];

function recomputeEmployeeTotals(emp: TabelEmployee, daysInMonth: number): TabelEmployee {
  let totalDaysWorked = 0;
  let totalHoursWorked = 0;
  let absenceDays = 0;
  let transferredDays = 0;
  let isTerminated = false;

  for (let d = 1; d <= daysInMonth; d++) {
    const val = emp.dailyAttendance[d];
    if (typeof val === 'number' && val > 0) {
      totalDaysWorked += 1;
      totalHoursWorked += val;
    } else if (val === 'П') {
      absenceDays += 1;
    } else if (val === 'А') {
      transferredDays += 1;
    } else if (val === 'У') {
      isTerminated = true;
    }
  }

  return {
    ...emp,
    totalDaysWorked,
    totalHoursWorked,
    absenceDays,
    transferredDays,
    isTerminated,
  };
}

export function SmartTabelPage() {
  const { t } = useTranslation();
  const [selectedMonth, setSelectedMonth] = useState<'2026-11' | '2026-05'>('2026-11');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [employees, setEmployees] = useState<TabelEmployee[]>(SAMPLE_TABEL_EMPLOYEES);
  const [signatories, setSignatories] = useState<SignatoryStatus[]>(INITIAL_SIGNATORIES);
  const [activeAnomalyTab, setActiveAnomalyTab] = useState<'all' | 'duplicates' | 'missing' | 'terminated'>('all');
  const [exporting, setExporting] = useState(false);

  const daysInMonth = selectedMonth === '2026-11' ? 30 : 31;
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const departments = useMemo(() => {
    const deps = new Set(employees.map((e) => e.department));
    return ['all', ...Array.from(deps)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchDep = departmentFilter === 'all' || emp.department === departmentFilter;
      const matchSearch =
        q === '' ||
        emp.fullName.toLowerCase().includes(q) ||
        emp.profession.toLowerCase().includes(q) ||
        emp.personnelNumber.toLowerCase().includes(q);
      return matchDep && matchSearch;
    });
  }, [employees, departmentFilter, searchTerm]);

  // Real anomaly detection across the attendance grid
  const anomalies = useMemo(() => {
    const seenNumbers = new Map<string, number>();
    employees.forEach((e) => {
      seenNumbers.set(e.personnelNumber, (seenNumbers.get(e.personnelNumber) ?? 0) + 1);
    });

    const list: Array<{ id: string; kind: 'duplicates' | 'missing' | 'terminated'; employee: string; detail: string }> = [];
    for (const emp of employees) {
      if ((seenNumbers.get(emp.personnelNumber) ?? 0) > 1) {
        list.push({
          id: `dup-${emp.id}`,
          kind: 'duplicates',
          employee: emp.fullName,
          detail: `Duplicate personnel ID ${emp.personnelNumber}`,
        });
      }
      const blankCount = daysArray.filter((d) => emp.dailyAttendance[d] === '' || emp.dailyAttendance[d] === undefined).length;
      if (blankCount > 0) {
        list.push({
          id: `miss-${emp.id}`,
          kind: 'missing',
          employee: emp.fullName,
          detail: `${blankCount} unrecorded blank day(s) in ${selectedMonth}`,
        });
      }
      if (emp.isTerminated && emp.totalHoursWorked > 0) {
        list.push({
          id: `term-${emp.id}`,
          kind: 'terminated',
          employee: emp.fullName,
          detail: `Marked У (Terminated) but has ${emp.totalHoursWorked}h logged`,
        });
      }
    }
    return list;
  }, [employees, daysArray, selectedMonth]);

  const visibleAnomalies = useMemo(
    () => anomalies.filter((a) => activeAnomalyTab === 'all' || a.kind === activeAnomalyTab),
    [anomalies, activeAnomalyTab],
  );

  const handleCycleCell = (empId: string, day: number) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== empId) return emp;
        const current = emp.dailyAttendance[day] ?? '';
        const idx = ATTENDANCE_CYCLE.indexOf(current);
        const nextVal = ATTENDANCE_CYCLE[(idx + 1) % ATTENDANCE_CYCLE.length]!;
        const updated: TabelEmployee = {
          ...emp,
          dailyAttendance: { ...emp.dailyAttendance, [day]: nextVal },
        };
        return recomputeEmployeeTotals(updated, daysInMonth);
      }),
    );
  };

  const handleSign = (index: number) => {
    setSignatories((prev) => {
      const target = prev[index];
      if (!target) return prev;
      // Enforce sequential approval: cannot sign level N before level N-1
      if (!target.isSigned && index > 0 && !prev[index - 1]?.isSigned) {
        return prev;
      }
      return prev.map((sig, i) =>
        i === index
          ? {
              ...sig,
              isSigned: !sig.isSigned,
              signedAt: !sig.isSigned ? new Date().toISOString().slice(0, 16).replace('T', ' ') : undefined,
            }
          : sig,
      );
    });
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await exportSmartTabelExcel(selectedMonth, daysInMonth, filteredEmployees, signatories);
    } finally {
      setExporting(false);
    }
  };

  const getAttendanceCellClass = (state: AttendanceState | undefined) => {
    if (state === '0') {
      return 'bg-surface-secondary text-content-tertiary font-bold';
    }
    if (state === '' || state === undefined) {
      return 'bg-amber-500/10 text-amber-700 font-semibold border border-dashed border-amber-300';
    }
    if (state === 'П') {
      return 'bg-red-500/15 text-red-700 font-black';
    }
    if (state === 'А') {
      return 'bg-blue-500/15 text-blue-700 font-bold';
    }
    if (state === 'У') {
      return 'bg-purple-500/20 text-purple-800 font-black';
    }
    if (typeof state === 'number' && state > 0) {
      return 'bg-semantic-success/10 text-semantic-success font-semibold';
    }
    return '';
  };

  const signedCount = signatories.filter((s) => s.isSigned).length;

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto animate-fade-in">
      <RoadPageHeader
        title={t('road.tabel_title')}
        subtitle="147 monthly timesheet employees · 39 professions · Click any day cell to cycle (8 → 0 → Blank → П → А → У)"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Download size={14} />}
            disabled={exporting}
            onClick={() => void handleExportExcel()}
          >
            {exporting ? 'Exporting...' : t('road.tabel_export_excel')}
          </Button>
        }
      />

      {/* ── CRITICAL DATA INTEGRITY WARNING BANNER (147 vs 182) ─────── */}
      <div className="rounded-xl border border-semantic-warning/40 bg-semantic-warning/10 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-semantic-warning/20 text-semantic-warning shrink-0 mt-0.5">
            <ShieldAlert size={20} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-content-primary flex items-center gap-2">
              <span>Data Integrity Reconciliation Guard</span>
              <Badge variant="warning" size="xs">Auto-Merge Blocked</Badge>
            </h3>
            <p className="text-xs text-content-secondary leading-relaxed">
              {t('road.tabel_discrepancy_alert')}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-2xs text-content-secondary font-medium">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} className="text-semantic-success" />
                Monthly Timesheet: <strong>147 Employees</strong>
              </span>
              <span className="text-content-tertiary">•</span>
              <span className="flex items-center gap-1">
                <Info size={13} className="text-oe-blue" />
                Daily Site Roster: <strong>182 Personnel</strong>
              </span>
              <span className="text-content-tertiary">•</span>
              <span className="text-semantic-warning font-semibold">
                Discrepancy: +35 Subcontractor / Daily Crew workers
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5 Strict Attendance States Legend ───────────────────────── */}
      <div className="rounded-xl border border-border-light bg-surface-primary p-3 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-2xs">
          <span className="font-bold uppercase tracking-wider text-content-tertiary">
            Attendance States:
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-xs bg-surface-secondary text-content-tertiary border border-border-light">0</span>
              <span className="text-content-secondary">{t('road.tabel_legend_0')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-xs bg-amber-500/10 text-amber-700 border border-dashed border-amber-300">—</span>
              <span className="text-content-secondary">{t('road.tabel_legend_blank')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-xs bg-red-500/15 text-red-700">П</span>
              <span className="text-content-secondary">{t('road.tabel_legend_p')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-xs bg-blue-500/15 text-blue-700">А</span>
              <span className="text-content-secondary">{t('road.tabel_legend_a')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-xs bg-purple-500/20 text-purple-800">У</span>
              <span className="text-content-secondary">{t('road.tabel_legend_u')}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Filters & Search Toolbar ───────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value as '2026-11' | '2026-05')}
            aria-label={t('road.tabel_month')}
            className="oe-select text-xs font-semibold"
          >
            <option value="2026-11">November 2026 (Active Report)</option>
            <option value="2026-05">May 2026 (Karakalpakstan Baseline)</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label={t('road.tabel_department')}
            className="oe-select text-xs"
          >
            {departments.map((dep) => (
              <option key={dep} value={dep}>
                {dep === 'all' ? 'All Departments / Crews' : dep}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('road.tabel_search')}
            className="oe-input pl-8 py-1.5 text-xs w-full"
          />
        </div>
      </div>

      {/* ── Monthly Timesheet 30/31-Day Attendance Grid ────────────── */}
      <Card>
        <CardContent className="p-0">
          {filteredEmployees.length === 0 ? (
            <div className="py-10 text-center text-xs text-content-tertiary">
              No employees match your filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[600px] border-b border-border-light">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-20 bg-surface-secondary shadow-xs">
                  <tr className="border-b border-border-light text-3xs font-bold text-content-tertiary uppercase tracking-wider">
                    <th className="py-2.5 px-3 sticky left-0 z-30 bg-surface-secondary w-12 text-center">#</th>
                    <th className="py-2.5 px-3 sticky left-12 z-30 bg-surface-secondary min-w-[200px]">Full Name & Profession</th>
                    <th className="py-2.5 px-2 text-center">No</th>
                    {daysArray.map((d) => (
                      <th key={d} className="py-2.5 px-1 text-center w-7 min-w-[28px] tabular-nums">
                        {d}
                      </th>
                    ))}
                    <th className="py-2.5 px-2 text-center bg-surface-tertiary font-bold">Days</th>
                    <th className="py-2.5 px-2 text-center bg-surface-tertiary font-bold">Hours</th>
                    <th className="py-2.5 px-2 text-center text-red-600 font-bold">П</th>
                    <th className="py-2.5 px-2 text-center text-blue-600 font-bold">А</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light text-content-primary">
                  {filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-surface-secondary/50 transition-colors">
                      <td className="py-2 px-3 sticky left-0 z-10 bg-surface-primary text-center font-mono text-content-tertiary text-2xs">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 sticky left-12 z-10 bg-surface-primary min-w-[200px]">
                        <div className="font-semibold text-content-primary truncate">{emp.fullName}</div>
                        <div className="text-3xs text-content-tertiary truncate">
                          {emp.profession} · <span className="text-oe-blue font-medium">{emp.department}</span>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-3xs text-content-quaternary">
                        {emp.personnelNumber}
                      </td>
                      {daysArray.map((day) => {
                        const val = emp.dailyAttendance[day];
                        return (
                          <td
                            key={day}
                            onClick={() => handleCycleCell(emp.id, day)}
                            title="Click to cycle attendance state (8 → 0 → Blank → П → А → У)"
                            className={`cursor-pointer select-none py-1.5 px-0.5 text-center text-2xs tabular-nums border-r border-border-light/50 hover:ring-1 hover:ring-oe-blue/50 ${getAttendanceCellClass(val)}`}
                          >
                            {val === '' || val === undefined ? '' : val}
                          </td>
                        );
                      })}
                      <td className="py-2 px-2 text-center font-bold tabular-nums bg-surface-tertiary/50">
                        {emp.totalDaysWorked}
                      </td>
                      <td className="py-2 px-2 text-center font-bold tabular-nums text-oe-blue bg-surface-tertiary/50">
                        {emp.totalHoursWorked}
                      </td>
                      <td className="py-2 px-2 text-center font-semibold text-red-600 tabular-nums">
                        {emp.absenceDays > 0 ? emp.absenceDays : '—'}
                      </td>
                      <td className="py-2 px-2 text-center font-semibold text-blue-600 tabular-nums">
                        {emp.transferredDays > 0 ? emp.transferredDays : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Automatic Discrepancy & Anomaly Checks ─────────────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <AlertTriangle size={17} className="text-semantic-warning" />
              <span>{t('road.tabel_anomaly_check')}</span>
              <Badge variant={anomalies.length > 0 ? 'warning' : 'success'} size="xs">
                {anomalies.length} found
              </Badge>
            </div>
          }
          action={
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'missing', 'duplicates', 'terminated'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveAnomalyTab(tab)}
                  className={`px-2.5 py-1 rounded text-2xs font-semibold capitalize ${
                    activeAnomalyTab === tab
                      ? 'bg-oe-blue text-white'
                      : 'bg-surface-secondary text-content-secondary hover:text-content-primary'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          }
        />
        <CardContent>
          {visibleAnomalies.length === 0 ? (
            <div className="py-4 text-xs text-semantic-success font-medium">
              No anomalies detected in the selected category.
            </div>
          ) : (
            <div className="space-y-2">
              {visibleAnomalies.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-border-light bg-surface-secondary/30 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-content-primary">{item.employee}</span>
                    <span className="text-content-tertiary ml-2">— {item.detail}</span>
                  </div>
                  <Badge variant="warning" size="xs">{item.kind}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Six-Level Signatory Approval Workflow ──────────────────── */}
      <Card>
        <CardHeader
          title={
            <div className="flex items-center gap-2">
              <FileCheck size={18} className="text-semantic-success" />
              <span>{t('road.tabel_signatories_title')}</span>
              <Badge variant={signedCount === signatories.length ? 'success' : 'neutral'} size="xs">
                {signedCount} / {signatories.length} Signed
              </Badge>
            </div>
          }
        />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {signatories.map((sig, i) => {
              const canSign = sig.isSigned || i === 0 || Boolean(signatories[i - 1]?.isSigned);
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-3.5 transition-all ${
                    sig.isSigned
                      ? 'border-semantic-success/40 bg-semantic-success/5'
                      : 'border-border-light bg-surface-primary'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-3xs font-bold uppercase tracking-wider text-content-tertiary">
                        Level {i + 1} · {sig.roleTitle}
                      </span>
                      <h4 className="text-xs font-bold text-content-primary">{sig.fullName}</h4>
                      <p className="text-3xs text-content-secondary">
                        {sig.positionRu} ({sig.positionUz})
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canSign}
                      onClick={() => handleSign(i)}
                      className={`p-1.5 rounded-lg transition-transform ${
                        !canSign
                          ? 'opacity-40 cursor-not-allowed bg-surface-tertiary text-content-tertiary'
                          : sig.isSigned
                            ? 'bg-semantic-success text-white shadow-2xs hover:scale-105'
                            : 'bg-surface-tertiary text-content-tertiary hover:bg-surface-secondary hover:scale-105'
                      }`}
                      title={
                        !canSign
                          ? `Requires Level ${i} approval first`
                          : sig.isSigned
                            ? 'Revoke Signature'
                            : 'Approve & Sign'
                      }
                    >
                      {sig.isSigned ? <Check size={16} /> : <X size={16} />}
                    </button>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-border-light flex items-center justify-between text-2xs">
                    <span className={`font-semibold ${sig.isSigned ? 'text-semantic-success' : 'text-content-tertiary'}`}>
                      {sig.isSigned ? `Signed: ${sig.signedAt}` : 'Pending Approval'}
                    </span>
                    <span className="text-3xs text-content-quaternary">
                      {sig.isSigned ? 'Sequential OK' : canSign ? 'Ready' : `Locked (Lvl ${i})`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default SmartTabelPage;
