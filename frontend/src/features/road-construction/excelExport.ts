// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Real Excel (.xlsx) export utilities powered by ExcelJS

import ExcelJS from 'exceljs';
import type {
  AsphaltBatchDelivery,
  MaterialLifecycleLedger,
  SignatoryStatus,
  TabelEmployee,
} from './types';
import { TARGET_ROAD_PROJECT } from './types';

function triggerDownload(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportSmartTabelExcel(
  month: string,
  daysInMonth: number,
  employees: TabelEmployee[],
  signatories: SignatoryStatus[],
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(`Tabel ${month}`);

  ws.addRow([
    `${TARGET_ROAD_PROJECT.code} — ${TARGET_ROAD_PROJECT.name}`,
  ]);
  ws.addRow([`Monthly Workforce Attendance (Smart Tabel) · Period: ${month}`]);
  ws.addRow([]);

  const dayHeaders = Array.from({ length: daysInMonth }, (_, i) => String(i + 1));
  const headerRow = ws.addRow([
    '#',
    'Personnel No',
    'Full Name',
    'Profession',
    'Department',
    ...dayHeaders,
    'Days',
    'Hours',
    'П (Absent)',
    'А (Transf.)',
  ]);
  headerRow.font = { bold: true };

  employees.forEach((emp, idx) => {
    const dayValues = Array.from({ length: daysInMonth }, (_, i) => {
      const val = emp.dailyAttendance[i + 1];
      return val === undefined ? '' : val;
    });
    ws.addRow([
      idx + 1,
      emp.personnelNumber,
      emp.fullName,
      emp.profession,
      emp.department,
      ...dayValues,
      emp.totalDaysWorked,
      emp.totalHoursWorked,
      emp.absenceDays,
      emp.transferredDays,
    ]);
  });

  ws.addRow([]);
  ws.addRow(['Six-Level Signatory Approval Chain']);
  signatories.forEach((sig, i) => {
    ws.addRow([
      `Level ${i + 1}`,
      sig.roleTitle,
      sig.fullName,
      sig.isSigned ? `Signed (${sig.signedAt ?? ''})` : 'Pending Approval',
    ]);
  });

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, `Smart_Tabel_${TARGET_ROAD_PROJECT.code.replace(/\//g, '_')}_${month}.xlsx`);
}

export async function exportMaterialsLedgerExcel(
  ledger: MaterialLifecycleLedger[],
  batches: AsphaltBatchDelivery[],
): Promise<void> {
  const wb = new ExcelJS.Workbook();

  const wsLedger = wb.addWorksheet('5-Stage Lifecycle');
  wsLedger.addRow([`${TARGET_ROAD_PROJECT.code} — Material Lifecycle Ledger`]).font = { bold: true };
  wsLedger.addRow([
    'Code',
    'Material',
    'Unit',
    'Dispatched',
    'Received',
    'Accepted',
    'Used in Road',
    'Remaining Stock',
    'Compliance %',
  ]).font = { bold: true };

  for (const m of ledger) {
    wsLedger.addRow([
      m.materialCode,
      m.materialName,
      m.unit,
      m.dispatched,
      m.received,
      m.accepted,
      m.usedInConstruction,
      m.remainingStock,
      m.complianceRatePct,
    ]);
  }

  const wsBatches = wb.addWorksheet('Asphalt Batches');
  wsBatches.addRow([
    'Batch No',
    'Mix Type',
    'Plant',
    'Truck',
    'Driver',
    'Tonnes',
    'Dispatch',
    'Arrival',
    'Plant Temp (°C)',
    'Placement Temp (°C)',
    'Finish Temp (°C)',
    'PK Range',
    'Lane',
    'Status',
  ]).font = { bold: true };

  for (const b of batches) {
    wsBatches.addRow([
      b.batchNumber,
      b.mixTypeName,
      b.plantSource,
      b.truckPlate,
      b.driverName,
      b.quantityTonnes,
      b.dispatchTime,
      b.siteArrivalTime,
      b.departureTempC,
      b.placementTempC,
      b.compactionFinishTempC,
      `${b.startPK} - ${b.endPK}`,
      b.lane,
      b.status,
    ]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, `Asphalt_Materials_${TARGET_ROAD_PROJECT.code.replace(/\//g, '_')}.xlsx`);
}

export interface DailyOperationEntry {
  station: string;
  operation: string;
  output: string;
  fleet: string;
  status: string;
}

export async function exportDailyReportExcel(
  reportDate: string,
  weatherNote: string,
  operations: DailyOperationEntry[],
  materials: Array<{ name: string; unit: string; received: number; used: number; remaining: number; source: string }>,
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(`Daily Report ${reportDate}`);

  ws.addRow([`DAILY SITE REPORT — ${TARGET_ROAD_PROJECT.code} (${TARGET_ROAD_PROJECT.name})`]).font = {
    bold: true,
    size: 13,
  };
  ws.addRow([`Report Date: ${reportDate}`, `Weather: ${weatherNote}`]);
  ws.addRow([]);

  ws.addRow(['Station (PK)', 'Operation', 'Output', 'Machinery', 'Status']).font = { bold: true };
  for (const op of operations) {
    ws.addRow([op.station, op.operation, op.output, op.fleet, op.status]);
  }

  ws.addRow([]);
  ws.addRow(['Material', 'Unit', 'Received', 'Used', 'Remaining', 'Source']).font = { bold: true };
  for (const m of materials) {
    ws.addRow([m.name, m.unit, m.received, m.used, m.remaining, m.source]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(buffer as ArrayBuffer, `DAILY_REPORT_${reportDate}.xlsx`);
}
